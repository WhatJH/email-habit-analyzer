"use client";

import { useState } from "react";

type InboxLevel = "small" | "medium" | "large" | "huge";
type UnreadLevel = "low" | "mid" | "high" | "extreme";
type NewsletterLevel = "none" | "few" | "many" | "flood";
type CleanFreq = "daily" | "weekly" | "monthly" | "rare";

interface Answers {
  inbox: InboxLevel | null;
  unread: UnreadLevel | null;
  newsletter: NewsletterLevel | null;
  cleanFreq: CleanFreq | null;
}

interface AnalysisResult {
  typeName: string;
  typeLabel: string;
  description: string;
  difficultyScore: number; // 1~5
  carbonKg: number;
  treeEquiv: number;
  tips: string[];
}

const initialAnswers: Answers = {
  inbox: null,
  unread: null,
  newsletter: null,
  cleanFreq: null,
};

export default function HomePage() {
  const [answers, setAnswers] = useState<Answers>(initialAnswers);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleSelect = <K extends keyof Answers>(
    key: K,
    value: Answers[K],
  ) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const handleAnalyze = () => {
    if (!answers.inbox || !answers.unread || !answers.newsletter || !answers.cleanFreq) {
      alert("모든 질문에 답변해 주세요!");
      return;
    }

    const res = analyzeHabit(answers);
    setResult(res);
  };

  const handleReset = () => {
    setAnswers(initialAnswers);
    setResult(null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-50">
      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* 헤더 */}
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            메일 습관 분석기
          </h1>
          <p className="text-slate-300 text-sm md:text-base">
            몇 가지 질문에 답하면, 현재 메일 사용 습관과 정리 난이도, 
            그리고 대략적인 디지털 탄소 발자국을 진단해 드립니다.
          </p>
        </header>

        {/* 카드 컨테이너 */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl p-5 md:p-6 space-y-8">
          {/* 질문 섹션 */}
          <section>
            <h2 className="text-lg font-semibold mb-4">1. 내 메일함 상태 입력</h2>
            <div className="space-y-5">

              {/* Q1 */}
              <QuestionBlock
                title="받은편지함(받은 메일함)에 쌓여 있는 메일 수는 어느 쪽에 더 가깝나요?"
                value={answers.inbox}
                options={[
                  { value: "small", label: "0 ~ 500개" },
                  { value: "medium", label: "500 ~ 2,000개" },
                  { value: "large", label: "2,000 ~ 5,000개" },
                  { value: "huge", label: "5,000개 이상" },
                ]}
                onChange={val => handleSelect("inbox", val as InboxLevel)}
              />

              {/* Q2 */}
              <QuestionBlock
                title="읽지 않은(파란색 표시) 메일은 어느 정도인가요?"
                value={answers.unread}
                options={[
                  { value: "low", label: "거의 없다 (항상 0 ~ 50개 정도)" },
                  { value: "mid", label: "조금 있다 (50 ~ 200개 정도)" },
                  { value: "high", label: "꽤 많다 (200 ~ 1,000개 사이)" },
                  { value: "extreme", label: "엄청 많다 (1,000개 이상)" },
                ]}
                onChange={val => handleSelect("unread", val as UnreadLevel)}
              />

              {/* Q3 */}
              <QuestionBlock
                title="뉴스레터·광고성 메일(쇼핑몰, 서비스 홍보 등)은 어느 정도 받나요?"
                value={answers.newsletter}
                options={[
                  { value: "none", label: "거의 안 받는다" },
                  { value: "few", label: "몇 개 정도만 구독 중" },
                  { value: "many", label: "매일 꽤 여러 개 도착" },
                  { value: "flood", label: "메일함이 뉴스레터/광고로 도배 수준" },
                ]}
                onChange={val => handleSelect("newsletter", val as NewsletterLevel)}
              />

              {/* Q4 */}
              <QuestionBlock
                title="메일함을 직접 열어 정리(삭제·분류)하는 주기는 어느 정도인가요?"
                value={answers.cleanFreq}
                options={[
                  { value: "daily", label: "자주 정리한다 (매일/이틀에 한 번)" },
                  { value: "weekly", label: "가끔 정리한다 (주 1회 정도)" },
                  { value: "monthly", label: "간헐적으로 한다 (한 달에 한 번 정도)" },
                  { value: "rare", label: "거의 안 한다 (생각날 때만/거의 안 함)" },
                ]}
                onChange={val => handleSelect("cleanFreq", val as CleanFreq)}
              />
            </div>

            <div className="flex flex-wrap gap-3 mt-6">
              <button
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold transition"
                onClick={handleAnalyze}
              >
                진단하기
              </button>
              <button
                className="px-4 py-2 rounded-xl border border-slate-600 text-slate-200 text-sm hover:bg-slate-800 transition"
                onClick={handleReset}
              >
                초기화
              </button>
            </div>
          </section>

          {/* 결과 섹션 */}
          {result && (
            <section className="border-t border-slate-800 pt-6">
              <h2 className="text-lg font-semibold mb-3">2. 분석 결과</h2>

              <div className="grid gap-4 md:grid-cols-[2fr,3fr]">
                {/* 타입 카드 */}
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
                  <span className="inline-flex text-xs px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/40">
                    {result.typeLabel}
                  </span>
                  <h3 className="text-xl font-bold mt-1">{result.typeName}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {result.description}
                  </p>

                  <div className="mt-3 space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">정리 난이도</span>
                      <span className="font-semibold">
                        {difficultyLabel(result.difficultyScore)}
                      </span>
                    </div>
                    <DifficultyBar score={result.difficultyScore} />
                  </div>
                </div>

                {/* 탄소/루틴 카드 */}
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-400 mb-1">
                      디지털 탄소 발자국 (대략 추정)
                    </p>
                    <p className="text-2xl font-bold">
                      {result.carbonKg.toFixed(1)} kg CO₂e
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      대략 성인 나무 약{" "}
                      <span className="font-semibold text-emerald-300">
                        {result.treeEquiv.toFixed(1)}그루
                      </span>{" "}
                      가 1년 동안 흡수하는 탄소량에 해당하는 수준입니다
                      (거친 추정값).
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-400 mb-1">
                      추천 정리 루틴
                    </p>
                    <ul className="text-sm list-disc list-inside space-y-1 text-slate-200">
                      {result.tips.map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </section>
          )}

          {!result && (
            <p className="text-xs text-slate-500">
              * 이 도구는 메일 개수·습관에 기반한 대략적인 진단 서비스이며, 
              실제 탄소 배출량과는 차이가 있을 수 있습니다.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

// ================== 하위 컴포넌트 & 로직 ==================

interface QuestionBlockProps<T extends string> {
  title: string;
  value: T | null;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

function QuestionBlock<T extends string>({
  title,
  value,
  options,
  onChange,
}: QuestionBlockProps<T>) {
  return (
    <div>
      <p className="text-sm font-medium mb-2">{title}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {options.map(opt => {
          const selected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={[
                "text-left text-xs md:text-sm px-3 py-2 rounded-lg border transition",
                selected
                  ? "bg-emerald-500 text-slate-950 border-emerald-400"
                  : "bg-slate-900/60 border-slate-700 hover:border-slate-500",
              ].join(" ")}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DifficultyBar({ score }: { score: number }) {
  const percentage = (score / 5) * 100;
  return (
    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
      <div
        className="h-full rounded-full bg-emerald-500 transition-all"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

function difficultyLabel(score: number): string {
  if (score <= 2) return "낮음 (조금만 정리해도 OK)";
  if (score === 3) return "중간 (계획적인 정리가 필요)";
  if (score === 4) return "높음 (단계별 정리 전략 필요)";
  return "매우 높음 (장기 프로젝트로 정리 추천)";
}

// 실제 분석 로직
function analyzeHabit(answers: Answers): AnalysisResult {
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

  // 범위 제한
  if (difficulty < 1) difficulty = 1;
  if (difficulty > 5) difficulty = 5;

  // 3) 대략적인 탄소 추정 (아주 거친 모델)
  //    - 메일 1통당 4g CO2e 기준
  //    - 정리 빈도가 낮을수록 보관 가중치 증가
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
  const carbonKg = totalGrams / 1000; // g → kg

  // 나무 환산 (매우 러프하게 1그루 ≈ 10kg/년 가정)
  const treeEquiv = carbonKg / 10;

  // 4) 사용자 유형 분류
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
  };
}

function classifyUser(
  answers: Answers,
  difficulty: number,
  inboxCount: number,
): Pick<AnalysisResult, "typeName" | "typeLabel" | "description"> {
  // 몇 가지 단순 규칙으로 유형 나누기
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
    tips.push("받은편지함을 바로 비우기보다, '1년 이상 된 메일'부터 단계적으로 정리하는 것을 추천합니다.");
  } else if (inboxCount > 2000) {
    tips.push("받은편지함 상단부터가 아니라, 오래된 페이지부터 들어가 삭제 루틴을 시작해 보세요.");
  } else {
    tips.push("현재 수준에서는 주 1회 5~10분 정도만 투자해도 충분히 건강한 메일 환경을 유지할 수 있습니다.");
  }

  if (answers.newsletter === "many" || answers.newsletter === "flood") {
    tips.push("자주 보지 않는 뉴스레터·프로모션 메일은 구독 해지 또는 자동 분류(필터)를 설정해 두는 것이 좋습니다.");
  }

  if (answers.cleanFreq === "rare") {
    tips.push("하루에 단 5개라도 '읽지 않는 메일' 폴더를 만들어 옮기거나 삭제하는 작은 루틴부터 시작해 보세요.");
  } else if (answers.cleanFreq === "monthly") {
    tips.push("한 달에 한 번 정리하는 대신, 주 1회 5분씩 정리하는 쪽이 심리적 부담을 더 줄여줍니다.");
  }

  if (difficulty >= 4) {
    tips.push("메일 정리를 혼자 한 번에 끝내려 하기보다, 날짜·보낸 사람·주제별로 나누어 여러 번에 걸쳐 진행해 보세요.");
  }

  if (tips.length === 0) {
    tips.push("현재 습관은 비교적 안정적입니다. 중요한 메일에만 라벨·즐겨찾기를 붙여두면 더 빠른 검색과 관리가 가능합니다.");
  }

  return tips;
}
