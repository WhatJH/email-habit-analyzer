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
        <header className="mb-2">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            메일 습관 분석기
          </h1>
          <p className="text-slate-300 text-sm md:text-base">
            몇 가지 질문에 답하면, 현재 메일 사용 습관과 정리 난이도,
            그리고 대략적인 디지털 탄소 발자국을 진단해 드립니다.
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
              <CleanupPlanPreview result={result} />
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
