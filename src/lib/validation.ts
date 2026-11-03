import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
  name: z.string().trim().min(1).max(80).optional()
});
export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128)
});
export const orderSchema = z.object({ productId: z.string().min(1).max(100) });
export const submissionSchema = z.object({
  orderId: z.string().min(1).max(100),
  reference: z.string().trim().min(3).max(120),
  note: z.string().trim().max(500).optional()
});
export const reviewSchema = z.object({
  orderId: z.string().min(1).max(100),
  action: z.enum(["APPROVE", "REJECT"]),
  reason: z.string().trim().max(500).optional()
});
export const productSchema = z.object({
  countryId: z.string().min(1),
  displayId: z.string().min(3).max(60),
  tier: z.enum(["STANDARD_VIP","SILVER_VIP","GOLD_VIP","DIAMOND_VIP","ULTRA_VIP"]),
  description: z.string().trim().min(5).max(500),
  priceCents: z.number().int().min(0).max(100000000),
  currency: z.string().length(3).transform(s => s.toUpperCase()),
  status: z.enum(["AVAILABLE","UNAVAILABLE","ARCHIVED"]).default("AVAILABLE")
});
