import { z } from 'zod';

export const CreateApiKeySchema = z.object({
  name: z.string().min(1).max(255),
  expiresAt: z.date().optional(),
});

export const ApiKeyResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  keyPrefix: z.string(),
  lastUsedAt: z.date().nullable(),
  expiresAt: z.date().nullable(),
  createdAt: z.date(),
});

export const ApiKeyCreatedResponseSchema = ApiKeyResponseSchema.extend({
  key: z.string(),
});

export type CreateApiKeyInput = z.infer<typeof CreateApiKeySchema>;
export type ApiKeyResponse = z.infer<typeof ApiKeyResponseSchema>;
export type ApiKeyCreatedResponse = z.infer<typeof ApiKeyCreatedResponseSchema>;
