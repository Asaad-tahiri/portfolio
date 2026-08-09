import { z } from "zod/v4";

export const projectSchema = z.object({
  slug: z
    .string()
    .min(1, "Le slug est requis")
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Le slug ne peut contenir que des lettres minuscules, chiffres et tirets"),
  title: z.string().min(1, "Le titre est requis").max(200),
  description: z.string().max(5000).optional(),
  highlights: z.string().max(2000).optional(),
  thumbnailUrl: z.url("URL invalide").optional(),
  demoUrl: z.url("URL invalide").optional(),
  technologies: z.array(z.string().max(50)).max(20).default([]),
  isPublished: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
});

export type ProjectFormData = z.infer<typeof projectSchema>;
