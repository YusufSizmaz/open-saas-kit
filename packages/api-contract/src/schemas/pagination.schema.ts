import { z } from 'zod';

export const PaginationInputSchema = z.object({
  cursor: z.string().uuid().optional(),
  limit: z.number().min(1).max(100).default(20),
  direction: z.enum(['forward', 'backward']).default('forward'),
});

export function PaginatedResponseSchema<T extends z.ZodType>(itemSchema: T) {
  return z.object({
    items: z.array(itemSchema),
    nextCursor: z.string().uuid().nullable(),
    previousCursor: z.string().uuid().nullable(),
    hasMore: z.boolean(),
  });
}

export type PaginationInput = z.infer<typeof PaginationInputSchema>;

export interface PaginatedResponse<T> {
  items: T[];
  nextCursor: string | null;
  previousCursor: string | null;
  hasMore: boolean;
}
