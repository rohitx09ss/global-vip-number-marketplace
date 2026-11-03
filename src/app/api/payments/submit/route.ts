import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/security";
import { submissionSchema } from "@/lib/validation";
import { AuditAction } from "@prisma/client";
export async function POST(req: Request) {
 const user=await currentUser(); if(!user) return NextResponse.redirect(new URL("/login",req.url),303);
 const form=await req.formData(); const parsed=submissionSchema.safeParse({orderId:form.get("orderId"),reference:form.get("reference"),note:form.get("note")||undefined});
 if(!parsed.success) return NextResponse.json({error:"Invalid test reference"}, {status:400});
 const order=await prisma.order.findFirst({where:{id:parsed.data.orderId,userId:user.id,status:"PENDING",isDemo:true}});
 if(!order) return NextResponse.json({error:"Pending demo order not found"}, {status:404});
 await prisma.$transaction([
  prisma.paymentSubmission.create({data:{orderId:order.id,kind:"REFERENCE",reference:parsed.data.reference,note:parsed.data.note}}),
  prisma.adminAuditLog.create({data:{actorId:user.id,action:AuditAction.PAYMENT_SUBMITTED,entityType:"Order",entityId:order.id,details:{demo:true}}})
 ]);
 return NextResponse.redirect(new URL("/orders",req.url),303);
}
