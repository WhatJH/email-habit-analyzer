// app/routine/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PlanItem, getGmailSearchUrl } from "../analyze/lib/mailHabit";

export default function RoutinePage() {
  const [plan, setPlan] = useState<PlanItem[]>([]);
  const [completedDays, setCompletedDays] = useState<number[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const raw = localStorage.getItem("mail-weekly-plan");
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as PlanItem[];
        setPlan(parsed);
      } catch (e) {
        console.error("failed to parse mail-weekly-plan", e);
      }
    }

    const savedCompleted = localStorage.getItem("mail-weekly-completed");
    if (savedCompleted) {
      try {
        const parsed = JSON.parse(savedCompleted) as number[];
        setCompletedDays(parsed);
      } catch (e) {
        console.error("failed to parse mail-weekly-completed", e);
      }
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem(
      "mail-weekly-completed",
      JSON.stringify(completedDays),
    );
  }, [completedDays]);

  const toggleDay = (day: number) => {
    setCompletedDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day],
    );
  };

  const completionRate =
    plan.length === 0
      ? 0
      : Math.round((completedDays.length / plan.length) * 100);

  const handleOpenGmail = (query?: string) => {
    if (!query) return;
    const url = getGmailSearchUrl(query);
    window.open(url, "_blank");
  };

  if (!loaded) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center">
        <p className="text-sm text-slate-400">루틴 불러오는 중...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-50">
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <header className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-2xl md:text-3xl font-bold">
              메일 7일 정리 루틴 체크
            </h1>
            <Link
              href="/analyze"
              className="text-[11px] md:text-xs text-emerald-300 hover:text-emerald-200 underline underline-offset-4"
            >
              ↺ 루틴 다시 생성하기
            </Link>
          </div>

          <p className="text-xs md:text-sm text-slate-300">
            Analyze 페이지에서 생성한 정리 루틴을, 여기서 투두처럼 체크하면서 진행해 보세요.
          </p>

          <p className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1 text-[11px] text-slate-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            이번 주 메일 정리 루틴
          </p>
        </header>

        {plan.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 text-sm text-slate-300">
            저장된 루틴이 없습니다.{" "}
            <Link
              href="/analyze"
              className="text-emerald-400 underline underline-offset-2"
            >
              메일 습관 분석
            </Link>{" "}
            페이지에서 먼저 루틴을 생성해 주세요.
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-5">
            {/* 진행률 */}
            <div className="space-y-2">
              <p className="text-xs text-slate-400">진행률</p>
              <p className="text-sm font-semibold">
                {completedDays.length} / {plan.length}일 완료 ({completionRate}
                %)
              </p>
              <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
            </div>

            {/* 투두 리스트 */}
            <ol className="space-y-3 text-sm">
              {plan.map(item => {
                const done = completedDays.includes(item.day);
                return (
                  <li
                    key={item.day}
                    className={[
                      "rounded-lg border px-3 py-2 transition",
                      done
                        ? "border-emerald-500/60 bg-emerald-500/5"
                        : "border-slate-800 bg-slate-900/80 hover:border-slate-600",
                    ].join(" ")}
                  >
                    <div className="flex items-start gap-3">
                      {/* 체크박스 */}
                      <button
                        type="button"
                        onClick={() => toggleDay(item.day)}
                        className={[
                          "mt-1 flex h-4 w-4 items-center justify-center rounded border text-[10px]",
                          done
                            ? "border-emerald-400 bg-emerald-500 text-slate-950"
                            : "border-slate-600 bg-slate-900 text-slate-400",
                        ].join(" ")}
                      >
                        {done ? "✓" : ""}
                      </button>

                      {/* 내용 + 실행 버튼 */}
                      <div className="flex-1 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                              Day {item.day}
                            </span>
                            <span className="font-semibold text-[13px]">
                              {item.title}
                            </span>
                          </div>

                          {item.searchQuery && (
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenGmail(item.searchQuery)
                              }
                              className="rounded-lg bg-emerald-500/90 px-3 py-1 text-[11px] font-semibold text-slate-950 hover:bg-emerald-400"
                            >
                              Gmail에서 실행
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-slate-300">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </main>
  );
}
