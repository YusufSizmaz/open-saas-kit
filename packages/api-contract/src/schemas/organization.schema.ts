import { z } from 'zod';

export const CreateOrganizationSchema = z.object({
  name: z.string().min(2).max(255),
});

export const UpdateOrganizationSchema = z.object({
  name: z.string().min(2).max(255).optional(),
  logoUrl: z.string().url().nullable().optional(),
});

export const TransferOwnershipSchema = z.object({
  targetMemberId: z.string().uuid(),
  password: z.string(),
});

export const DeleteOrganizationSchema = z.object({
  password: z.string(),
});

export const OrganizationResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  logoUrl: z.string().nullable(),
  plan: z.string(),
  createdAt: z.date(),
});

export type CreateOrganizationInput = z.infer<typeof CreateOrganizationSchema>;
export type UpdateOrganizationInput = z.infer<typeof UpdateOrganizationSchema>;
export type TransferOwnershipInput = z.infer<typeof TransferOwnershipSchema>;
export type DeleteOrganizationInput = z.infer<typeof DeleteOrganizationSchema>;
export type OrganizationResponse = z.infer<typeof OrganizationResponseSchema>;
