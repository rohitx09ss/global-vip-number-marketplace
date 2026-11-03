import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reviewOrder } from "@/lib/orders";
import { telegramCall } from "@/lib/telegram";

type Update = {
 message?: { text?: string; from?: { id: number }; chat?: { id: number } };
 callback_query?: { id: string; data?: string; from: { id: number }; message?: { chat: { id: number }; message_id: number } };
};
const admins=()=>new Set((process.env.TELEGRAM_ADMIN_IDS??"").split(",").map(s=>s.trim()).filter(Boolean));
const isAdmin=(id:number)=>admins().has(String(id));
export async function POST(req: Request) {
 const secret=process.env.TELEGRAM_WEBHOOK_SECRET;
 if(!secret||req.headers.get("x-telegram-bot-api-secret-token")!==secret) return NextResponse.json({error:"Unauthorized"},{status:401});
 const update=await req.json() as Update;
 try {
  if(update.callback_query) {
   const q=update.callback_query;
   if(!isAdmin(q.from.id)) { await telegramCall("answerCallbackQuery",{callback_query_id:q.id,text:"Not authorized",show_alert:true}); return NextResponse.json({ok:true}); }
   const parts=(q.data??"").split(":");
   if(parts[0]==="review"&&parts.length===3) {
    try {
     const result=await reviewOrder({orderId:parts[2],action:parts[1]==="approve"?"APPROVE":"REJECT",reason:parts[1]==="reject"?"Rejected by authorized Telegram admin (contact support for details).":undefined});
     await telegramCall("answerCallbackQuery",{callback_query_id:q.id,text:`Order ${result.status.toLowerCase()}`});
     if(q.message) await telegramCall("editMessageText",{chat_id:q.message.chat.id,message_id:q.message.message_id,text:`Order ${result.id}: ${result.status}\\nDEMO ONLY — no real payment was processed.`});
    } catch(e) { await telegramCall("answerCallbackQuery",{callback_query_id:q.id,text:e instanceof Error?e.message:"Review failed",show_alert:true}); }
   } else if(parts[0]==="view"&&parts[1]) {
    const order=await prisma.order.findUnique({where:{id:parts[1]},include:{user:true,product:{include:{country:true}}}});
    await telegramCall("answerCallbackQuery",{callback_query_id:q.id,text:order?`${order.status} · ${order.user.email}`:"Order not found",show_alert:true});
   } else await telegramCall("answerCallbackQuery",{callback_query_id:q.id,text:"Invalid action",show_alert:true});
  } else if(update.message?.text&&update.message.chat&&update.message.from) {
   const {text,chat,from}=update.message;
   if(!isAdmin(from.id)) await telegramCall("sendMessage",{chat_id:chat.id,text:"This bot is restricted to configured admin Telegram IDs."});
   else if(text.startsWith("/start")||text.startsWith("/help")) await telegramCall("sendMessage",{chat_id:chat.id,text:"Global VIP demo admin bot\\n/pending — pending demo orders\\n/order ORDER_ID — inspect order\\n/help — this help"});
   else if(text.startsWith("/pending")) {
    const orders=await prisma.order.findMany({where:{status:"PENDING",isDemo:true},include:{user:true,product:{include:{country:true}}},take:15,orderBy:{createdAt:"asc"}});
    await telegramCall("sendMessage",{chat_id:chat.id,text:orders.length?orders.map(o=>`${o.id}\\n${o.user.email}\\n${o.product.country.name} ${o.product.displayId}\\n${(o.amountCents/100).toFixed(2)} ${o.currency} DEMO`).join("\\n\\n"):"No pending demo orders."});
   } else if(text.startsWith("/order ")) {
    const id=text.slice(7).trim(); const o=await prisma.order.findUnique({where:{id},include:{user:true,product:{include:{country:true}}}});
    await telegramCall("sendMessage",{chat_id:chat.id,text:o?`Order ${o.id}\\nStatus: ${o.status}\\nCustomer: ${o.user.email}\\nListing: ${o.product.country.name} ${o.product.displayId}\\nAmount: ${(o.amountCents/100).toFixed(2)} ${o.currency} DEMO`:"Order not found"});
   } else await telegramCall("sendMessage",{chat_id:chat.id,text:"Unknown command. Use /help"});
  }
 } catch { /* Do not leak secrets or personal data in webhook response. Telegram retries can be handled safely by order state checks. */ }
 return NextResponse.json({ok:true});
}
