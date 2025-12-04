"use client";

import { useMemo } from "react";
import {
  AnalysisResult,
  generateWeeklyPlan,
  getCleanupPatterns,
  PlanItem,
  PatternBlock,
} from "../lib/mailHabit";
import { useRouter } from "next/navigation";

interface CleanupPlanPreviewProps {
  result: AnalysisResult;
}

export default function CleanupPlanPreview({ result }: CleanupPlanPreviewProps) {
  const router = useRouter();

  const weeklyPlan = useMemo<PlanItem[]>(
    () => generateWeeklyPlan(result),
    [result],
  );
  const patternBlocks = useMemo<PatternBlock[]>(
    () => getCleanupPatterns(result),
    [result],
  );

  const handleSaveAndGo = () => {
    // 루틴을 localStorage에 저장
    if (typeof window !== "undefined") {
      localStorage.setItem("mail-weekly-plan", JSON.stringify(weeklyPlan));
    }
    router.push("/routine");
  };

  return (
    <section className="border-t border-slate-800 pt-6 space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-1">
          2. 결과 기반 7일 메일 정리 루틴
        </h2>
        <p className="text-xs text-slate-400">
          아래 루틴은 형님의 메일 패턴을 바탕으로 생성된 초안입니다.
          이 루틴을 저장해서, 별도의 체크 페이지에서 투두처럼 관리할 수 있어요.
        </p>
      </div>

      {/* 7일 루틴 프리뷰 (체크박스 X) */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
        <h3 className="text-sm font-semibold mb-1">7일 정리 루틴 (미리보기)</h3>
        <ol className="space-y-3 text-sm">
          {weeklyPlan.map(item => (
            <li
              key={item.day}
              className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2"
            >
              <div className="font-semibold text-[13px]">{item.title}</div>
              <p className="mt-1 text-xs text-slate-300">{item.description}</p>
            </li>
          ))}
        </ol>

        <button
          type="button"
          onClick={handleSaveAndGo}
          className="mt-4 w-full rounded-lg bg-emerald-500/90 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          이 루틴으로 투두 시작하기
        </button>
      </div>

      {/* 정리 기준/팁은 그대로 아래에 둬도 됨 */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
        <h3 className="text-sm font-semibold mb-1">
          메일 정리 기준 & 우선순위 가이드
        </h3>
        <div className="grid gap-3 md:grid-cols-2">
          {patternBlocks.map(block => (
            <div
              key={block.title}
              className="rounded-lg border border-slate-800 bg-slate-900/70 p-3"
            >
              <p className="text-xs font-semibold mb-1 text-slate-100">
                {block.title}
              </p>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-300">
                {block.items.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
