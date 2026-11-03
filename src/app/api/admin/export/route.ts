import { NextResponse } from "next/server";
import { currentUser } from "@/lib/security";
import { prisma } from "@/lib/prisma";
export async function GET() {
 const user=await currentUser(); if(!user||user.role!=="ADMIN") return NextResponse.json({error:"Forbidden"},{status:403});
 const orders=await prisma.order.findMany({where:{isDemo:true},include:{user:true,product:{include:{country:true}}},orderBy:{createdAt:"desc"}});
 const esc=(v:unknown)=>`"${String(v??"").replaceAll('"','""')}"`;
 const rows=[["order_id","created_at","customer_email","country","demo_identifier","tier","amount","currency","status","is_demo"].map(esc).join(","),...orders.map(o=>[o.id,o.createdAt.toISOString(),o.user.email,o.product.country.name,o.product.displayId,o.product.tier,(o.amountCents/100).toFixed(2),o.currency,o.status,"true"].map(esc).join(","))];
 return new NextResponse(rows.join("\\r\\n"),{headers:{"content-type":"text/csv; charset=utf-8","content-disposition":"attachment; filename=demo-orders.csv","cache-control":"no-store"}});
}
