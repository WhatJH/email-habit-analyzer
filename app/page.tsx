import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-50">
      <div className="max-w-xl px-4 text-center space-y-4">
        <h1 className="text-3xl md:text-4xl font-bold">
        메일 습관 진단 서비스
        </h1>
        <p className="text-sm md:text-base text-slate-300">
            내 메일 사용습관을 기반으로 탄소 배출량을 가늠하고<br />
            나에게 맞는 정리 루틴을 알려주는 서비스입니다.
          </p>

        <Link
          href="/analyze"
          className="inline-flex items-center justify-center rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          진단하러 가기
        </Link>
      </div>
    </main>
  );
}
