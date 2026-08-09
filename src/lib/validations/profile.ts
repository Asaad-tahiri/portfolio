import { z } from "zod/v4";

export const profileSchema = z.object({
  fullName: z.string().min(1, "Le nom est requis").max(100),
  title: z.string().min(1, "Le titre est requis").max(200),
  bio: z.string().max(2000).optional(),
  summary: z.string().max(500).optional(),
  email: z.email("Email invalide").optional(),
  phone: z.string().max(20).optional(),
  location: z.string().max(100).optional(),
  photoUrl: z.url("URL invalide").optional(),
});

export type ProfileFormData = z.infer<typeof profileSchema>;
