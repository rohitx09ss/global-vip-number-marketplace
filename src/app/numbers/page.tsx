import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export default async function Numbers({ searchParams }: { searchParams: Promise<{ country?: string; tier?: string; q?: string }> }) {
  const params = await searchParams;
  const countries = await prisma.country.findMany({ where: { enabled: true }, orderBy: { name: "asc" } }).catch(() => []);
  const products = await prisma.product.findMany({
    where: { status: "AVAILABLE", isDemo: true,
      ...(params.country ? { country: { iso2: params.country } } : {}),
      ...(params.tier ? { tier: params.tier as never } : {}),
      ...(params.q ? { OR: [{ displayId: { contains: params.q, mode: "insensitive" } }, { country: { name: { contains: params.q, mode: "insensitive" } } }] } : {})
    },
    include: { country: true }, orderBy: [{ priceCents: "asc" }, { createdAt: "desc" }], take: 200
  }).catch(() => []);
  return <main className="mx-auto max-w-7xl px-5 py-10">
    <div className="mb-8"><p className="gold text-xs uppercase tracking-[.25em]">The catalog</p><h1 className="mt-2 text-4xl font-black">Browse demo listings</h1><p className="mt-3 text-sm text-slate-400">Fictional identifiers only — DEMO — NOT FOR CALLING OR OTP.</p></div>
    <form className="glass mb-8 grid gap-3 rounded-2xl p-4 md:grid-cols-[1fr_1fr_1fr_auto]">
      <input className="field" name="q" placeholder="Search country or pattern" defaultValue={params.q}/>
      <select className="field" name="country" defaultValue={params.country ?? ""}><option value="">All countries</option>{countries.map(c=><option key={c.id} value={c.iso2}>{c.name}</option>)}</select>
      <select className="field" name="tier" defaultValue={params.tier ?? ""}><option value="">All VIP tiers</option>{["STANDARD_VIP","SILVER_VIP","GOLD_VIP","DIAMOND_VIP","ULTRA_VIP"].map(t=><option key={t} value={t}>{t.replaceAll("_"," ")}</option>)}</select>
      <button className="btn" type="submit">Filter</button>
    </form>
    <div className="mb-4 text-sm text-slate-400">{products.length} listings shown</div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{products.map(p=><article key={p.id} className="glass rounded-2xl p-5">
      <div className="flex items-start justify-between gap-3"><span className="rounded-full border border-amber-300/20 px-2 py-1 text-[10px] gold">DEMO ONLY</span><span className="text-xs text-slate-500">{p.country.iso2} · {p.country.dialCode}</span></div>
      <h2 className="mt-5 break-words text-2xl font-bold tracking-wide">{p.displayId}</h2><p className="mt-2 text-xs font-semibold text-amber-200">DEMO — NOT FOR CALLING OR OTP</p>
      <p className="mt-4 min-h-10 text-sm text-slate-400">{p.description}</p>
      <div className="mt-5 flex items-end justify-between border-t border-white/10 pt-4"><div><p className="text-xs text-slate-500">Tier</p><p className="gold text-sm font-bold">{p.tier.replaceAll("_"," ")}</p></div><div className="text-right"><p className="text-xl font-bold">${(p.priceCents/100).toLocaleString("en-US",{minimumFractionDigits:2})}</p><p className="text-[10px] text-slate-500">DEMO PRICE</p></div></div>
      <form action="/api/orders" method="post" className="mt-5"><input type="hidden" name="productId" value={p.id}/><Link className="btn w-full" href={`/login?next=${encodeURIComponent("/checkout?productId="+p.id)}`}>Sign in to continue</Link></form>
    </article>)}</div>
    {products.length===0 && <div className="glass rounded-2xl p-10 text-center text-slate-400">No listings found. Run the database seed script after migration.</div>}
  </main>;
}
