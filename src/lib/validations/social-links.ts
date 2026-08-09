import { z } from "zod/v4";

export const socialLinkSchema = z.object({
  platform: z.string().min(1, "La plateforme est requise").max(50),
  url: z.url("URL invalide"),
  label: z.string().max(100).optional(),
  sortOrder: z.number().int().min(0).default(0),
});

export type SocialLinkFormData = z.infer<typeof socialLinkSchema>;
