import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/security";
import { orderSchema } from "@/lib/validation";
import { notifyPendingOrder } from "@/lib/telegram";
export async function POST(req: Request) {
 const user=await currentUser();
 if(!user) return NextResponse.redirect(new URL("/login",req.url),303);
 const form=await req.formData(); const parsed=orderSchema.safeParse({productId:form.get("productId")});
 if(!parsed.success) return NextResponse.json({error:"Invalid product"}, {status:400});
 const product=await prisma.product.findUnique({where:{id:parsed.data.productId},include:{country:true}});
 if(!product||product.status!=="AVAILABLE"||!product.isDemo) return NextResponse.json({error:"Demo listing unavailable"}, {status:404});
 const settings=await prisma.siteSettings.findUnique({where:{id:1}});
 if(settings?.demoMode===false) return NextResponse.json({error:"Live checkout is not configured. Demo orders are disabled."},{status:503});
 const order=await prisma.order.create({data:{userId:user.id,productId:product.id,amountCents:product.priceCents,currency:product.currency,isDemo:true,paymentMode:"DEMO"},include:{user:true,product:{include:{country:true}}}});
 await prisma.adminAuditLog.create({data:{actorId:user.id,action:"ORDER_CREATED",entityType:"Order",entityId:order.id,details:{isDemo:true}}});
 try { await notifyPendingOrder(order); } catch { /* Order remains valid if Telegram is not configured. */ }
 return NextResponse.redirect(new URL("/orders",req.url),303);
}
