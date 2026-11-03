import { NextResponse } from "next/server";
import { currentUser } from "@/lib/security";
import { reviewOrder } from "@/lib/orders";
export async function POST(req: Request) {
 const user=await currentUser();
 if(!user||user.role!=="ADMIN") return NextResponse.json({error:"Forbidden"},{status:403});
 const form=await req.formData();
 const orderId=String(form.get("orderId")||""); const action=String(form.get("action")||"");
 const reason=String(form.get("reason")||"");
 if(!orderId||!["APPROVE","REJECT"].includes(action)) return NextResponse.json({error:"Invalid review request"},{status:400});
 try { await reviewOrder({orderId,action:action as "APPROVE"|"REJECT",actorId:user.id,reason}); }
 catch(e) { const message=e instanceof Error?e.message:"REVIEW_FAILED"; return NextResponse.json({error:message},{status:409}); }
 return NextResponse.redirect(new URL("/admin",req.url),303);
}
