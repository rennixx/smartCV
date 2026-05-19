import { z } from "zod";

export const submitPaymentSchema = z.object({
  cvId: z.string().uuid(),
  amountIqd: z.number().int().min(1000).max(50000),
  method: z.enum(["FastPay", "FIB", "ZainCash", "AsiaHawala", "NassWallet"]),
  transactionId: z.string().trim().max(120).optional(),
  screenshotUrl: z.string().trim().max(2000).optional(),
});

export const adminDecisionSchema = z.object({
  adminNote: z.string().trim().max(500).optional(),
});
