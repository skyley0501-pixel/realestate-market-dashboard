import { z } from "zod";

export const TransactionSearchQuerySchema = z.object({
  municipalityCode: z.string().optional(),
  propertyType: z.string().optional(),
  floorPlan: z.string().optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().nonnegative().optional(),
  // 未指定時に全件（数十万件）を返すとDB負荷とVercelのレスポンス上限超過を招くため既定値を設ける
  limit: z.coerce.number().int().positive().max(100).default(50),
  offset: z.coerce.number().int().nonnegative().optional(),
});

export type TransactionSearchQuery = z.infer<typeof TransactionSearchQuerySchema>;
