import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validation";
import { createSession } from "@/lib/security";
export async function POST(req: Request) {
 const form=await req.formData();
 const parsed=registerSchema.safeParse({email:form.get("email"),password:form.get("password"),name:form.get("name")||undefined});
 if(!parsed.success) return NextResponse.json({error:"Invalid registration fields"}, {status:400});
 const email=parsed.data.email.toLowerCase();
 if(await prisma.user.findUnique({where:{email}})) return NextResponse.redirect(new URL("/register?error=Account%20already%20exists",req.url),303);
 const user=await prisma.user.create({data:{email,name:parsed.data.name,passwordHash:await bcrypt.hash(parsed.data.password,12)}});
 await createSession(user.id);
 return NextResponse.redirect(new URL("/orders",req.url),303);
}
