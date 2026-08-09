import Link from 'next/link';

export default function Hero() {
  return (
    <section className="relative overflow-hidden px-4 pt-16 pb-20 text-center sm:pt-20 sm:pb-24">
      <div className="pointer-events-none absolute left-1/2 top-[-60px] h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(14,165,233,0.14)_0%,transparent_70%)] blur-3xl" />

      <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-2 shadow-sm">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
          <span className="text-xs font-bold tracking-[0.14em] text-sky-700 sm:text-sm">
            ANGEL WASTE PAPER MART
          </span>
        </div>

        <h1 className="max-w-4xl text-4xl font-black leading-tight text-slate-900 sm:text-5xl lg:text-6xl">
          Sell Your Scrap at the
          <span className="block bg-gradient-to-r from-sky-600 via-cyan-500 to-emerald-500 bg-clip-text text-transparent">
            Best Price
          </span>
        </h1>

        <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-emerald-200 bg-gradient-to-r from-emerald-50 to-sky-50 px-4 py-2 shadow-sm">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
            <svg viewBox="0 0 24 24" fill="white" width="12" height="12">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
            </svg>
          </span>
          <span className="text-sm font-semibold text-emerald-700">In &amp; Around</span>
          <span className="text-sm font-extrabold tracking-wide text-slate-900">Thazhambur</span>
          <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-xs font-bold text-white">
            Available
          </span>
        </div>

        <p className="mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
          Doorstep pickup — fast, trusted, and eco-friendly
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {['⚡ Fast pickup', '💰 Best market price', '🌿 Trusted & local', '📅 Easy scheduling'].map((item) => (
            <span
              key={item}
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm"
            >
              {item}
            </span>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-stretch justify-center gap-4">
          <Link
            href="/book"
            className="group relative inline-flex min-w-[260px] items-center gap-4 overflow-hidden rounded-2xl bg-gradient-to-r from-sky-600 via-sky-500 to-cyan-500 px-6 py-4 text-left text-white shadow-[0_14px_30px_rgba(14,165,233,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(14,165,233,0.45)]"
          >
            <span className="inline-flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-white/15">
              <svg viewBox="0 0 24 24" fill="white" width="22" height="22">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zm-7-9c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
              </svg>
            </span>
            <span className="flex-1">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">
                Free doorstep service
              </span>
              <span className="block text-lg font-black sm:text-xl">
                Book a Pickup
              </span>
            </span>
            <span className="text-2xl font-light transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
            <span className="pointer-events-none absolute right-[-20px] top-[-20%] h-[140%] w-16 rotate-12 bg-white/10" />
          </Link>

          <Link
            href="/products"
            className="group relative inline-flex min-w-[260px] items-center gap-4 overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-4 text-left text-white shadow-[0_14px_30px_rgba(124,58,237,0.28)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(124,58,237,0.38)]"
          >
            <span className="inline-flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-white/15">
              <svg viewBox="0 0 24 24" fill="white" width="22" height="22">
                <path d="M19 6h-2c0-2.76-2.24-5-5-5S7 3.24 7 6H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-7-3c1.66 0 3 1.34 3 3H9c0-1.66 1.34-3 3-3zm0 10c-1.66 0-3-1.34-3-3h2c0 .55.45 1 1 1s1-.45 1-1h2c0 1.66-1.34 3-3 3z" />
              </svg>
            </span>
            <span className="flex-1">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">
                Affordable & quality
              </span>
              <span className="block text-lg font-black sm:text-xl">
                View Products
              </span>
            </span>
            <span className="text-2xl font-light transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>

{/*
          <a
            href={`tel:${process.env.NEXT_PUBLIC_PHONE || '+919876543210'}`}
            className="inline-flex min-w-[200px] items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-6 py-4 text-sm font-bold text-slate-900 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-sky-400 hover:shadow-md"
          >
            <svg viewBox="0 0 24 24" fill="#0ea5e9" width="18" height="18">
              <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.24 1.01l-2.21 2.2Z" />
            </svg>
            Call Now
          </a> */}
        </div>

        <div className="mt-10 flex items-center gap-2 text-slate-400">
          <span className="animate-bounce">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12l7 7 7-7" strokeLinecap="round" />
            </svg>
          </span>
        </div>
      </div>
    </section>
  );
}