// app/analyze/components/AnalysisResultCard.tsx
"use client";

import { AnalysisResult } from "../lib/mailHabit";

export default function AnalysisResultCard({ result }: { result: AnalysisResult }) {
  return (
    <section className="border-t border-slate-800 pt-6 space-y-4">
      <h2 className="text-lg font-semibold mb-1">2. 분석 결과</h2>

      <div className="grid gap-4 md:grid-cols-[2fr,3fr]">
        {/* 타입 카드 */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex text-xs px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/40">
              {result.typeLabel}
            </span>
            <span className="inline-flex text-[10px] px-2 py-1 rounded-full border border-slate-600 text-slate-300 uppercase tracking-wide">
              Carbon {result.carbonLevel}
            </span>
          </div>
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

        {/* 탄소 / 기본 팁 */}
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
              가 1년 동안 흡수하는 탄소량에 해당하는 수준입니다 (거친 추정값).
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400 mb-1">
              기본 추천 정리 방향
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
