import { z } from "zod/v4";

export const experienceSchema = z.object({
  company: z.string().min(1, "L'entreprise est requise").max(200),
  companyUrl: z.url("URL invalide").optional(),
  role: z.string().min(1, "Le rôle est requis").max(200),
  description: z.string().max(5000).optional(),
  achievements: z.string().max(5000).optional(),
  startDate: z.string().min(1, "La date de début est requise"),
  endDate: z.string().optional(),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export type ExperienceFormData = z.infer<typeof experienceSchema>;
