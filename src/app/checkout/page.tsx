import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/security";
import Link from "next/link";
export const dynamic="force-dynamic";
export default async function Checkout({ searchParams }: { searchParams: Promise<{productId?:string}> }) {
 const {productId}=await searchParams; const user=await currentUser();
 const product=productId?await prisma.product.findUnique({where:{id:productId},include:{country:true}}).catch(()=>null):null;
 if(!user) return <main className="mx-auto max-w-xl px-5 py-16"><div className="glass rounded-2xl p-8">Please <Link className="gold" href={`/login?next=${encodeURIComponent(`/checkout?productId=${productId??""}`)}`}>sign in</Link> to create a demo order.</div></main>;
 if(!product||product.status!=="AVAILABLE"||!product.isDemo) return <main className="mx-auto max-w-xl px-5 py-16"><div className="glass rounded-2xl p-8">Listing unavailable. <Link className="gold" href="/numbers">Browse catalog</Link></div></main>;
 return <main className="mx-auto max-w-xl px-5 py-16"><div className="glass rounded-3xl p-7"><p className="gold text-xs uppercase tracking-widest">Demo checkout</p><h1 className="mt-2 text-3xl font-bold">Review your order</h1><div className="my-6 rounded-2xl border border-white/10 bg-black/20 p-5"><p className="text-sm text-slate-400">{product.country.name}</p><h2 className="my-2 text-2xl font-bold">{product.displayId}</h2><p className="text-xs gold">DEMO — NOT FOR CALLING OR OTP</p><div className="mt-5 flex justify-between"><span>{product.tier.replaceAll("_"," ")}</span><b>${(product.priceCents/100).toFixed(2)} DEMO</b></div></div><p className="mb-5 text-sm leading-6 text-slate-300">No money is collected. Creating an order demonstrates a pending-payment review workflow only.</p><form action="/api/orders" method="post"><input type="hidden" name="productId" value={product.id}/><button className="btn w-full">Create demo order</button></form></div></main>;
}
