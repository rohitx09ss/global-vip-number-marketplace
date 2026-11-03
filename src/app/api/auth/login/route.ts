import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";
import { createSession } from "@/lib/security";
export async function POST(req: Request) {
 const form=await req.formData();
 const parsed=loginSchema.safeParse({email:form.get("email"),password:form.get("password")});
 if(!parsed.success) return NextResponse.redirect(new URL("/login?error=Invalid%20credentials",req.url),303);
 const user=await prisma.user.findUnique({where:{email:parsed.data.email.toLowerCase()}});
 if(!user||!(await bcrypt.compare(parsed.data.password,user.passwordHash))) return NextResponse.redirect(new URL("/login?error=Invalid%20credentials",req.url),303);
 await createSession(user.id);
 const next=String(form.get("next")||"/orders");
 return NextResponse.redirect(new URL(next.startsWith("/")&&!next.startsWith("//")?next:"/orders",req.url),303);
}
