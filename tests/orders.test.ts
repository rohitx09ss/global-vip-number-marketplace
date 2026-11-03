import { describe, it, expect } from "vitest";
import { reviewSchema, orderSchema, submissionSchema } from "../src/lib/validation";

describe("input validation",()=>{
 it("accepts a product id",()=>expect(orderSchema.safeParse({productId:"prod_123"}).success).toBe(true));
 it("rejects missing product id",()=>expect(orderSchema.safeParse({productId:""}).success).toBe(false));
 it("rejects short payment references",()=>expect(submissionSchema.safeParse({orderId:"o1",reference:"x"}).success).toBe(false));
 it("requires a valid review action",()=>expect(reviewSchema.safeParse({orderId:"o1",action:"DELETE"}).success).toBe(false));
 it("accepts approve review input",()=>expect(reviewSchema.safeParse({orderId:"o1",action:"APPROVE"}).success).toBe(true));
});
