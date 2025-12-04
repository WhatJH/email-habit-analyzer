// app/page.tsx
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-50">
      <div className="max-w-xl px-4 text-center space-y-4">
        <h1 className="text-3xl md:text-4xl font-bold">
          메일 데이터 분석 서비스 (베타)
        </h1>
        <p className="text-sm md:text-base text-slate-300">
          메일함 크기와 정리 습관만으로, 나의 디지털 탄소 발자국과
          7일 정리 루틴을 추천해주는 실험적인 도구입니다.
        </p>
        <Link
          href="/analyze"
          className="inline-flex items-center justify-center rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          메일 습관 진단하러 가기
        </Link>
      </div>
    </main>
  );
}
