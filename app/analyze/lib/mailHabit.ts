export type InboxLevel = "small" | "medium" | "large" | "huge";
export type UnreadLevel = "low" | "mid" | "high" | "extreme";
export type NewsletterLevel = "none" | "few" | "many" | "flood";
export type CleanFreq = "daily" | "weekly" | "monthly" | "rare";

export interface Answers {
  inbox: InboxLevel | null;
  unread: UnreadLevel | null;
  newsletter: NewsletterLevel | null;
  cleanFreq: CleanFreq | null;
}

export interface AnalysisResult {
  typeName: string;
  typeLabel: string;
  description: string;
  difficultyScore: number; // 1~5
  carbonKg: number;
  treeEquiv: number;
  tips: string[];
  carbonLevel: "LOW" | "MID" | "HIGH" | "EXTREME";
}

// ✅ 각 Day에 Gmail 검색 쿼리까지 넣을 수 있도록 확장
export type PlanItem = {
  day: number;
  title: string;
  description: string;
  searchQuery?: string; // Gmail에서 바로 실행할 검색 쿼리
};

export type PatternBlock = {
  title: string;
  items: string[];
};

// ✅ Gmail 검색 URL 생성 유틸
export function getGmailSearchUrl(query: string) {
  return `https://mail.google.com/mail/u/0/#search/${encodeURIComponent(
    query,
  )}`;
}

// ================== 분석 로직 ==================

export function analyzeHabit(answers: Answers): AnalysisResult {
  // 1) 대략적인 메일 수 추정
  let inboxCount = 0;
  switch (answers.inbox) {
    case "small":
      inboxCount = 300;
      break;
    case "medium":
      inboxCount = 1300;
      break;
    case "large":
      inboxCount = 3500;
      break;
    case "huge":
      inboxCount = 8000;
      break;
  }

  // 2) 정리 난이도 점수 (1~5)
  let difficulty = 1;

  if (answers.inbox === "medium") difficulty += 1;
  if (answers.inbox === "large") difficulty += 2;
  if (answers.inbox === "huge") difficulty += 3;

  if (answers.unread === "mid") difficulty += 1;
  if (answers.unread === "high") difficulty += 2;
  if (answers.unread === "extreme") difficulty += 3;

  if (answers.cleanFreq === "weekly") difficulty += 0.5;
  if (answers.cleanFreq === "monthly") difficulty += 1;
  if (answers.cleanFreq === "rare") difficulty += 1.5;

  if (difficulty < 1) difficulty = 1;
  if (difficulty > 5) difficulty = 5;

  // 3) 대략적인 탄소 추정
  const baseCarbonGrams = inboxCount * 4;

  let storageFactor = 1;
  if (answers.cleanFreq === "weekly") storageFactor = 1.2;
  if (answers.cleanFreq === "monthly") storageFactor = 1.5;
  if (answers.cleanFreq === "rare") storageFactor = 2.0;

  const newsletterFactor =
    answers.newsletter === "none"
      ? 0.9
      : answers.newsletter === "few"
      ? 1.0
      : answers.newsletter === "many"
      ? 1.2
      : 1.5;

  const totalGrams = baseCarbonGrams * storageFactor * newsletterFactor;
  const carbonKg = totalGrams / 1000;

  let carbonLevel: AnalysisResult["carbonLevel"];
  if (carbonKg < 5) carbonLevel = "LOW";
  else if (carbonKg < 15) carbonLevel = "MID";
  else if (carbonKg < 40) carbonLevel = "HIGH";
  else carbonLevel = "EXTREME";

  const treeEquiv = carbonKg / 10;

  const { typeName, typeLabel, description } = classifyUser(
    answers,
    difficulty,
    inboxCount,
  );

  const tips = buildTips(answers, difficulty, inboxCount);

  return {
    typeName,
    typeLabel,
    description,
    difficultyScore: difficulty,
    carbonKg,
    treeEquiv,
    tips,
    carbonLevel,
  };
}

function classifyUser(
  answers: Answers,
  difficulty: number,
  inboxCount: number,
): Pick<AnalysisResult, "typeName" | "typeLabel" | "description"> {
  if (inboxCount <= 500 && difficulty <= 2 && answers.cleanFreq !== "rare") {
    return {
      typeName: "정리 마스터형",
      typeLabel: "균형 잡힌 메일 사용자",
      description:
        "메일 개수도 많지 않고, 주기적으로 정리하는 편이라 전체적인 관리 상태가 양호한 편입니다. " +
        "지금과 같은 루틴을 유지하면서, 중요한 메일만 라벨링해두면 더 안정적인 관리가 가능합니다.",
    };
  }

  if (inboxCount > 5000 && answers.unread === "extreme") {
    return {
      typeName: "탄소 고위험 방치형",
      typeLabel: "메일 과부하 · 방치 패턴",
      description:
        "받은 메일 수와 읽지 않은 메일이 모두 많은 상태로, 메일함이 이미 상당히 과부하된 상태입니다. " +
        "디지털 탄소 측면에서도 불필요한 저장이 많이 일어나고 있을 가능성이 큽니다. " +
        "단기·중기 계획을 나누어 정리 전략을 세우는 것이 좋습니다.",
    };
  }

  if (
    (answers.newsletter === "many" || answers.newsletter === "flood") &&
    inboxCount >= 2000
  ) {
    return {
      typeName: "뉴스레터 폭주형",
      typeLabel: "구독·프로모션 과다 패턴",
      description:
        "구독·프로모션 메일이 많아 받은편지함 상당 부분을 차지하고 있을 가능성이 큽니다. " +
        "정리 난이도는 중~상 정도이며, 구독 해지와 자동 분류 설정만 잘해도 탄소와 관리 부담을 크게 줄일 수 있습니다.",
    };
  }

  if (answers.cleanFreq === "rare" && difficulty >= 3) {
    return {
      typeName: "미루는 정리형",
      typeLabel: "정리를 뒤로 미루는 패턴",
      description:
        "메일을 자주 열어보긴 하지만, 정리(삭제·분류)를 뒤로 미루는 경향이 있는 패턴입니다. " +
        "정리 자체가 큰 프로젝트처럼 느껴질 수 있어, '오늘 5개만 정리하기'와 같은 작은 루틴부터 시작하는 것이 좋습니다.",
    };
  }

  return {
    typeName: "보통 수준 사용자",
    typeLabel: "무난한 메일 관리 패턴",
    description:
      "메일 개수와 정리 습관이 극단적이지 않은 편으로, 약간의 루틴만 추가해도 충분히 건강한 메일 환경을 유지할 수 있는 상태입니다. " +
      "정리 기준과 간단한 규칙을 정해두면 장기적으로 디지털 탄소와 피로도를 모두 줄일 수 있습니다.",
  };
}

function buildTips(
  answers: Answers,
  difficulty: number,
  inboxCount: number,
): string[] {
  const tips: string[] = [];

  if (inboxCount > 5000) {
    tips.push(
      "받은편지함을 바로 비우기보다, '1년 이상 된 메일'부터 단계적으로 정리하는 것을 추천합니다.",
    );
  } else if (inboxCount > 2000) {
    tips.push(
      "받은편지함 상단부터가 아니라, 오래된 페이지부터 들어가 삭제 루틴을 시작해 보세요.",
    );
  } else {
    tips.push(
      "현재 수준에서는 주 1회 5~10분 정도만 투자해도 충분히 건강한 메일 환경을 유지할 수 있습니다.",
    );
  }

  if (answers.newsletter === "many" || answers.newsletter === "flood") {
    tips.push(
      "자주 보지 않는 뉴스레터·프로모션 메일은 구독 해지 또는 자동 분류(필터)를 설정해 두는 것이 좋습니다.",
    );
  }

  if (answers.cleanFreq === "rare") {
    tips.push(
      "하루에 단 5개라도 '읽지 않는 메일' 폴더를 만들어 옮기거나 삭제하는 작은 루틴부터 시작해 보세요.",
    );
  } else if (answers.cleanFreq === "monthly") {
    tips.push(
      "한 달에 한 번 정리하는 대신, 주 1회 5분씩 정리하는 쪽이 심리적 부담을 더 줄여줍니다.",
    );
  }

  if (difficulty >= 4) {
    tips.push(
      "메일 정리를 혼자 한 번에 끝내려 하기보다, 날짜·보낸 사람·주제별로 나누어 여러 번에 걸쳐 진행해 보세요.",
    );
  }

  if (tips.length === 0) {
    tips.push(
      "현재 습관은 비교적 안정적입니다. 중요한 메일에만 라벨·즐겨찾기를 붙여두면 더 빠른 검색과 관리가 가능합니다.",
    );
  }

  return tips;
}

// ================== 7일 루틴 / 정리 패턴 ==================

export function generateWeeklyPlan(result: AnalysisResult): PlanItem[] {
  const factor =
    result.carbonLevel === "EXTREME"
      ? 1.5
      : result.carbonLevel === "HIGH"
      ? 1.2
      : result.carbonLevel === "MID"
      ? 1
      : 0.7;

  const round = (n: number) => Math.max(1, Math.round(n));

  const oldMailCount = round(20 * factor);
  const unreadCount = round(50 * factor);
  const promoLabelCount = round(1 * factor);
  const newsletterUnsubCount = round(3 * factor);
  const bigAttachmentCount = round(10 * factor);

  return [
    {
      day: 1,
      title: `Day 1 - 오래된 메일 ${oldMailCount}개 삭제`,
      description:
        "1년 이상 지난 메일 위주로 정리해요. Gmail 검색창에 `older_than:1y` 를 입력해서 한 번에 모아본 뒤, 필요 없는 메일부터 삭제해 보세요.",
      searchQuery: "older_than:1y",
    },
    {
      day: 2,
      title: `Day 2 - 뉴스레터 구독 ${newsletterUnsubCount}개 해지`,
      description:
        '뉴스레터/프로모션 메일을 열고, 아래쪽의 "unsubscribe", "수신 거부" 버튼을 눌러 구독을 끊어주세요. 자주 안 보는 것부터 자르면 됩니다.',
      searchQuery: "unsubscribe OR 수신거부 OR 뉴스레터",
    },
    {
      day: 3,
      title: `Day 3 - 안 읽은 메일 ${unreadCount}개 정리`,
      description:
        "읽지 않은 메일만 필터링해서 한 번에 정리해요. `is:unread` 로 검색한 다음, 중요하지 않은 메일은 전체 선택 후 아카이브/삭제하세요.",
      searchQuery: "is:unread",
    },
    {
      day: 4,
      title: `Day 4 - 쇼핑몰/프로모션 라벨 ${promoLabelCount}개 만들기`,
      description:
        "자주 오는 쇼핑몰/광고 메일에는 자동 라벨을 만들어두면 관리가 쉬워집니다. 발신자 도메인(ex. @naver.com, @coupon.com)을 기준으로 필터를 만들어 보세요.",
      searchQuery: "세일 OR 할인 OR 쿠폰 OR 이벤트",
    },
    {
      day: 5,
      title: "Day 5 - 1년 이상 된 메일 재점검",
      description:
        "작년 이전 메일들 중에 진짜 보관해야 할 것만 남겨보세요. 계약, 영수증, 세금 관련 메일만 남기고 나머지는 과감하게 삭제/아카이브해도 괜찮습니다.",
      searchQuery: "older_than:2y",
    },
    {
      day: 6,
      title: `Day 6 - 큰 첨부파일 메일 ${bigAttachmentCount}개 아카이브/삭제`,
      description:
        "`larger:10M` 로 검색해서 용량이 큰 첨부파일 메일을 찾고, 이미 다운로드 받았거나 필요 없는 파일은 아카이브 또는 삭제해서 공간과 탄소를 줄여요.",
      searchQuery: "has:attachment larger:10M",
    },
    {
      day: 7,
      title: "Day 7 - 전체 정리 점검 & 규칙 만들기",
      description:
        "1주일 동안 정리한 결과를 보고, 앞으로 유지할 간단한 규칙 2~3가지만 정해보세요. 예: 매주 일요일 10분 정리, 새로 받는 뉴스레터는 바로 구독 해지 등.",
      // Day 7은 규칙 정하기라 별 쿼리 없음
    },
  ];
}

export function getCleanupPatterns(result: AnalysisResult): PatternBlock[] {
  const blocks: PatternBlock[] = [];

  blocks.push({
    title: "구독 해지 가능한 뉴스레터 패턴",
    items: [
      "제목에 항상 [뉴스레터], [소식지], [위클리] 등이 붙는 메일",
      "읽지 않은 상태로 3회 이상 쌓여 있는 정기 메일",
      "수신 거부(unsubscribe) 링크가 하단에 있는 광고성 메일",
    ],
  });

  blocks.push({
    title: "오래된 메일 정리 기준",
    items: [
      "1년 이상 지나고, 한 번도 다시 열어보지 않은 메일",
      "이벤트/세일/쿠폰 안내처럼 기간이 지난 메일",
      "이미 처리 완료된 업무/과제 관련 안내 메일",
    ],
  });

  if (result.carbonLevel === "HIGH" || result.carbonLevel === "EXTREME") {
    blocks.push({
      title: "우선 삭제 대상 메일",
      items: [
        "용량이 큰 첨부파일(사진, 영상, 압축파일)이 포함된 홍보 메일",
        "쇼핑몰/항공권/호텔 예약 안내 중 이미 지난 일정",
        "SNS 알림, 좋아요/댓글 알림 등 즉시성이 지난 알림 메일",
      ],
    });
  } else {
    blocks.push({
      title: "가볍게 정리해도 되는 메일",
      items: [
        "간단한 공지/안내 메일 중 이미 읽었고, 다시 볼 일이 없는 메일",
        "서비스 가입 축하, 환영 인사 메일",
        "중복된 알림이나 요약 메일 (하루/일주일 요약 등)",
      ],
    });
  }

  blocks.push({
    title: "정리 팁 요약",
    items: [
      "삭제가 무서우면 일단 아카이브로 보내고, 정말 필요 없겠다 싶을 때 한 번에 삭제해도 괜찮습니다.",
      "라벨/폴더를 너무 많이 만들지 말고, 3~5개 핵심 카테고리만 유지하는 것이 좋습니다.",
      "검색쿼리(older_than, larger, is:unread)를 자주 쓰면 정리가 훨씬 빨라집니다.",
    ],
  });

  return blocks;
}
