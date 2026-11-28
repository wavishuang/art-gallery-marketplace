export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16">
      <div className="max-w-2xl text-center space-y-4">
        <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">
          Art Gallery Marketplace · Step 1 Initialized
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-900">
          商業畫廊開放、二級流通與藝術租賃市集
        </h1>
        <p className="text-neutral-600 leading-relaxed">
          Next.js (App Router, TypeScript, Tailwind CSS) 與 Prisma + PostgreSQL
          核心資料架構已初始化完成，準備進入作品探索、租賃與二級流轉功能開發。
        </p>
      </div>
    </main>
  );
}
