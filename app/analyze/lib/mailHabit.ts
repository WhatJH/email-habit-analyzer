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
      title: `Day 1 - 오래된 메일 ${oldMailCount}개 정리하기`,
      description:
        "예전에 받았지만 다시 볼 일 없는 오래된 메일부터 가볍게 비워보세요. 부담 없이 시작하기 좋은 첫 단계예요.",
      searchQuery: "older_than:1y",
    },
    {
      day: 2,
      title: `Day 2 - 뉴스레터 구독 ${newsletterUnsubCount}개 정리`,
      description:
        "열어보지 않는 뉴스레터는 깔끔하게 구독을 줄여보세요. 메일함이 훨씬 가벼워지고 앞으로 들어오는 양도 확 줄어요.",
      searchQuery: "unsubscribe OR 수신거부 OR 뉴스레터",
    },
    {
      day: 3,
      title: `Day 3 - 안 읽은 메일 ${unreadCount}개 비우기`,
      description:
        "쌓아두기만 한 안 읽은 메일을 한 번에 정리해보세요. 중요하지 않은 것부터 빠르게 비우면 마음까지 시원해져요.",
      searchQuery: "is:unread",
    },
    {
      day: 4,
      title: `Day 4 - 쇼핑몰/프로모션 메일 정리 루틴 만들기`,
      description:
        "광고·이벤트 메일은 자동으로 걸러지게 라벨이나 필터를 만들어 두면 관리가 훨씬 편해져요. 앞으로 정리가 엄청 쉬워지는 날입니다.",
      searchQuery: "세일 OR 할인 OR 쿠폰 OR 이벤트",
    },
    {
      day: 5,
      title: "Day 5 - 오래된 메일 한 번 더 점검",
      description:
        "작년 이전 메일 중 꼭 보관해야 하는 것만 남겨보세요. 계약·영수증·증빙류만 남기면 메일함이 훨씬 깔끔해져요.",
      searchQuery: "older_than:2y",
    },
    {
      day: 6,
      title: `Day 6 - 큰 첨부파일 메일 ${bigAttachmentCount}개 비우기`,
      description:
        "용량 큰 첨부파일 메일은 탄소 부담도 높아요. 이미 다운로드한 파일은 과감하게 아카이브하거나 삭제해 가볍게 만들어보세요.",
      searchQuery: "has:attachment larger:10M",
    },
    {
      day: 7,
      title: "Day 7 - 이번 주 정리 마무리 & 유지 규칙 만들기",
      description:
        "7일 동안 만든 변화를 유지할 수 있도록 간단한 규칙을 정해 보세요. 예: 매주 10분 정리하기, 새 뉴스레터는 바로 구독 관리하기 등.",
    },
  ];
}  

export function getCleanupPatterns(result: AnalysisResult): PatternBlock[] {
    const blocks: PatternBlock[] = [];
  
    // 1) 뉴스레터/프로모션 정리 기준
    blocks.push({
      title: "구독 정리해도 괜찮은 뉴스레터",
      items: [
        "제목에 항상 [뉴스레터], [위클리], [소식지] 같은 말이 붙어 있는데 잘 열어보지 않는 메일",
        "읽지 않은 상태로 몇 주째 그대로 쌓여 있는 정기 메일",
        "맨 아래까지 내려가면 수신 거부 링크가 있는 광고성 메일",
      ],
    });
  
    // 2) 오래된 메일 기준
    blocks.push({
      title: "오래된 메일, 이렇게 보면 돼요",
      items: [
        "1년 이상 지났고, 다시 열어본 기억이 거의 없는 메일",
        "이벤트·세일·쿠폰 안내처럼 이미 기간이 끝난 메일",
        "진행이 끝난 과제·업무 안내 메일 중 다시 참고할 일이 없는 것들",
      ],
    });
  
    // 3) 탄소 수준에 따라 우선순위 다르게
    if (result.carbonLevel === "HIGH" || result.carbonLevel === "EXTREME") {
      blocks.push({
        title: "먼저 줄여보면 좋은 메일",
        items: [
          "사진·영상·압축파일처럼 용량이 큰 첨부가 있는데 내용은 광고에 가까운 메일",
          "쇼핑몰·항공권·호텔 예약 안내 중 이미 지나간 일정 관련 메일",
          "SNS 알림, 좋아요·댓글 알림처럼 한 번 보고 지나가면 되는 알림 메일",
        ],
      });
    } else {
      blocks.push({
        title: "가볍게 비워도 괜찮은 메일",
        items: [
          "읽긴 했지만, 다시 찾을 일은 거의 없을 단순 공지·안내 메일",
          "서비스 가입 축하, 환영 인사처럼 처음 한 번만 보면 되는 메일",
          "중복된 알림이나 하루·일주일 요약처럼 비슷한 내용이 반복되는 메일",
        ],
      });
    }
  
    // 4) 정리할 때 기억해 두면 좋은 팁
    blocks.push({
      title: "메일 정리할 때 기억해 두면 좋은 팁",
      items: [
        "바로 삭제가 부담되면 먼저 아카이브로 보내 두고, 정말 필요 없다고 느껴질 때 한 번에 정리해도 괜찮아요.",
        "라벨·폴더는 많을수록 헷갈리니, 3~5개 정도 핵심 카테고리만 유지하는 편이 관리하기 좋습니다.",
        "검색창에서 기간, 용량, 안 읽은 메일 같은 조건을 활용하면 정리해야 할 메일만 골라 보기가 훨씬 쉬워집니다.",
      ],
    });
  
    return blocks;
  }
  