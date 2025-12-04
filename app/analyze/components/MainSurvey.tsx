"use client";

import { Dispatch, SetStateAction } from "react";
import {
  Answers,
  InboxLevel,
  UnreadLevel,
  NewsletterLevel,
  CleanFreq,
} from "../lib/mailHabit";

interface Props {
  answers: Answers;
  setAnswers: Dispatch<SetStateAction<Answers>>;
  onAnalyze: () => void;
  onReset: () => void;
}

export default function MainSurvey({
  answers,
  setAnswers,
  onAnalyze,
  onReset,
}: Props) {
  const handleSelect = <K extends keyof Answers>(
    key: K,
    value: Answers[K],
  ) => {
    // 🔥 prev 타입 명시
    setAnswers((prev: Answers) => ({ ...prev, [key]: value }));
  };

  return (
    <section>
      <h2 className="text-lg font-semibold mb-4">1. 내 메일함 상태 입력</h2>
      <div className="space-y-5">
        <QuestionBlock<InboxLevel>
          title="받은편지함(받은 메일함)에 쌓여 있는 메일 수는 어느 쪽에 더 가깝나요?"
          value={answers.inbox}
          options={[
            { value: "small", label: "0 ~ 500개" },
            { value: "medium", label: "500 ~ 2,000개" },
            { value: "large", label: "2,000 ~ 5,000개" },
            { value: "huge", label: "5,000개 이상" },
          ]}
          onChange={val => handleSelect("inbox", val)}
        />

        <QuestionBlock<UnreadLevel>
          title="읽지 않은(파란색 표시) 메일은 어느 정도인가요?"
          value={answers.unread}
          options={[
            { value: "low", label: "거의 없다 (항상 0 ~ 50개 정도)" },
            { value: "mid", label: "조금 있다 (50 ~ 200개 정도)" },
            { value: "high", label: "꽤 많다 (200 ~ 1,000개 사이)" },
            { value: "extreme", label: "엄청 많다 (1,000개 이상)" },
          ]}
          onChange={val => handleSelect("unread", val)}
        />

        <QuestionBlock<NewsletterLevel>
          title="뉴스레터·광고성 메일(쇼핑몰, 서비스 홍보 등)은 어느 정도 받나요?"
          value={answers.newsletter}
          options={[
            { value: "none", label: "거의 안 받는다" },
            { value: "few", label: "몇 개 정도만 구독 중" },
            { value: "many", label: "매일 꽤 여러 개 도착" },
            { value: "flood", label: "메일함이 뉴스레터/광고로 도배 수준" },
          ]}
          onChange={val => handleSelect("newsletter", val)}
        />

        <QuestionBlock<CleanFreq>
          title="메일함을 직접 열어 정리(삭제·분류)하는 주기는 어느 정도인가요?"
          value={answers.cleanFreq}
          options={[
            { value: "daily", label: "자주 정리한다 (매일/이틀에 한 번)" },
            { value: "weekly", label: "가끔 정리한다 (주 1회 정도)" },
            { value: "monthly", label: "간헐적으로 한다 (한 달에 한 번 정도)" },
            { value: "rare", label: "거의 안 한다 (생각날 때만/거의 안 함)" },
          ]}
          onChange={val => handleSelect("cleanFreq", val)}
        />
      </div>

      <div className="flex flex-wrap gap-3 mt-6">
        <button
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold transition"
          onClick={onAnalyze}
        >
          진단하기
        </button>
        <button
          className="px-4 py-2 rounded-xl border border-slate-600 text-slate-200 text-sm hover:bg-slate-800 transition"
          onClick={onReset}
        >
          초기화
        </button>
      </div>
    </section>
  );
}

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
        {options.map((opt: { value: T; label: string }) => { // 🔥 opt 타입 명시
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
