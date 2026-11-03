import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma=new PrismaClient();
async function main(){
 const email=process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
 const password=process.env.INITIAL_ADMIN_PASSWORD;
 if(!email||!password||password.length<14) throw new Error("Set INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD (at least 14 characters) in environment.");
 const passwordHash=await bcrypt.hash(password,12);
 await prisma.user.upsert({where:{email},update:{passwordHash,role:UserRole.ADMIN},create:{email,passwordHash,role:UserRole.ADMIN,name:"Marketplace Admin"}});
 console.log(`Admin account ready for ${email}.`);
}
main().finally(()=>prisma.$disconnect());
