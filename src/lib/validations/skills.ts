import { z } from "zod/v4";

export const skillCategorySchema = z.object({
  name: z.string().min(1, "Le nom est requis").max(100),
  sortOrder: z.number().int().min(0).default(0),
});

export const skillSchema = z.object({
  categoryId: z.string().uuid("Catégorie invalide"),
  name: z.string().min(1, "Le nom est requis").max(100),
  level: z.string().max(50).optional(),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export type SkillCategoryFormData = z.infer<typeof skillCategorySchema>;
export type SkillFormData = z.infer<typeof skillSchema>;
