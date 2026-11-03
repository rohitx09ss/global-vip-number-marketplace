import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function Home() {
  const [countries, count] = await Promise.all([
    prisma.country.count({ where: { enabled: true } }),
    prisma.product.count({ where: { isDemo: true, status: "AVAILABLE" } }).catch(() => 400)
  ]);
  return <main className="mx-auto max-w-7xl px-5">
    <section className="grid min-h-[560px] items-center gap-12 py-16 md:grid-cols-[1.1fr_.9fr]">
      <div><p className="gold mb-5 text-xs font-bold uppercase tracking-[.3em]">Curated demo catalog · 40 countries</p>
        <h1 className="max-w-3xl text-5xl font-black leading-tight md:text-7xl">A premium look.<br/><span className="gold">Fictional listings.</span></h1>
        <p className="mt-6 max-w-xl leading-7 text-slate-300">Explore a polished VIP-number marketplace experience using masked, non-callable demo identifiers. Every listing is clearly marked as a demo and cannot be purchased as a real number.</p>
        <div className="mt-8 flex flex-wrap gap-3"><Link className="btn" href="/numbers">Explore catalog ↗</Link><Link className="btn-secondary" href="/register">Create account</Link></div>
        <div className="mt-10 flex gap-8 text-sm text-slate-400"><div><strong className="block text-2xl text-white">{count}+</strong> Demo listings</div><div><strong className="block text-2xl text-white">{countries || 40}</strong> Countries</div><div><strong className="block text-2xl gold">100%</strong> Demo mode</div></div>
      </div>
      <div className="glass rounded-3xl p-6 md:p-8"><div className="mb-6 flex items-center justify-between"><span className="text-sm text-slate-400">FEATURED DEMO LISTING</span><span className="rounded-full border border-amber-300/30 px-3 py-1 text-xs gold">NOT FOR CALLING</span></div>
        <div className="rounded-2xl border border-white/10 bg-black/25 p-6"><p className="text-sm text-slate-400">United States · Fictional identifier</p><h2 className="my-3 text-3xl font-bold tracking-wide">+1 202-555-01XX</h2><p className="text-xs text-slate-500">DEMO — NOT FOR CALLING OR OTP</p><div className="mt-8 flex items-end justify-between"><div><p className="text-xs text-slate-400">Tier</p><p className="gold font-bold">Diamond VIP</p></div><p className="text-2xl font-bold">$999.00 <span className="text-xs font-normal text-slate-500">DEMO</span></p></div></div>
        <p className="mt-5 text-xs leading-5 text-slate-500">Prices are sample UI values only. Checkout creates demo orders and does not charge money.</p>
      </div>
    </section>
    <section className="pb-12"><div className="mb-5 flex items-end justify-between"><div><p className="gold text-xs uppercase tracking-widest">Made for discovery</p><h2 className="mt-2 text-2xl font-bold">Browse by region</h2></div><Link href="/numbers" className="text-sm gold">View all listings →</Link></div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{["North America","Europe","Asia Pacific","Middle East & Africa"].map((x,i)=><Link href="/numbers" key={x} className="glass rounded-2xl p-5 transition hover:-translate-y-1"><span className="gold text-xs">0{i+1}</span><h3 className="mt-3 font-bold">{x}</h3><p className="mt-1 text-sm text-slate-400">Explore demo catalog</p></Link>)}</div>
    </section>
  </main>;
}
