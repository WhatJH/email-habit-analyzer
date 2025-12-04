"use client";

import { useState } from "react";
import { Answers, AnalysisResult, analyzeHabit } from "./lib/mailHabit";
import MainSurvey from "./components/MainSurvey";
import AnalysisResultCard from "./components/AnalysisResultCard";
import CleanupPlanPreview from "./components/CleanupPlanPreview";

export default function AnalyzePage() {
  const [answers, setAnswers] = useState<Answers>({
    inbox: null,
    unread: null,
    newsletter: null,
    cleanFreq: null,
  });

  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleAnalyze = () => {
    if (
      !answers.inbox ||
      !answers.unread ||
      !answers.newsletter ||
      !answers.cleanFreq
    ) {
      alert("모든 질문에 답변해 주세요!");
      return;
    }
    setResult(analyzeHabit(answers));
  };

  const handleReset = () => {
    setAnswers({
      inbox: null,
      unread: null,
      newsletter: null,
      cleanFreq: null,
    });
    setResult(null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-50">
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <header className="mb-2 space-y-2">
          <span className="inline-flex items-center rounded-full bg-slate-800/80 px-3 py-1 text-[11px] font-medium text-slate-300">
            STEP 1 · 메일 사용 습관 체크
          </span>

          <h1 className="text-3xl md:text-4xl font-bold">
            메일 습관 진단 검사
          </h1>

          <p className="text-slate-300 text-sm md:text-base">
            간단한 질문에 답하면, 메일 사용 습관과 정리 난이도,
            그리고 예상되는 디지털 탄소 배출량을 쉽게 확인할 수 있어요.
          </p>
        </header>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl p-5 md:p-6 space-y-8">
          <MainSurvey
            answers={answers}
            setAnswers={setAnswers}
            onAnalyze={handleAnalyze}
            onReset={handleReset}
          />

          {result ? (
            <>
              <AnalysisResultCard result={result} />

              {/* 👇 메일 정리 기준 우선순위 가이드 강조 섹션 */}
              <section className="mt-2 rounded-2xl border border-emerald-500/40 bg-emerald-950/20 px-4 py-4 md:px-5 md:py-5 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300 tracking-wide">
                    메일 정리 기준 우선순위 가이드
                  </span>
                  <span className="text-[11px] text-emerald-100/80">
                    · 어떤 메일부터 비우면 좋은지 한눈에 정리해 드려요.
                  </span>
                </div>

                <CleanupPlanPreview result={result} />
              </section>
            </>
          ) : (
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
