import { z } from "zod/v4";

export const educationSchema = z.object({
  institution: z.string().min(1, "L'établissement est requis").max(200),
  degree: z.string().min(1, "Le diplôme est requis").max(200),
  field: z.string().max(200).optional(),
  startDate: z.string().min(1, "La date de début est requise"),
  endDate: z.string().optional(),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export const certificationSchema = z.object({
  name: z.string().min(1, "Le nom est requis").max(200),
  issuer: z.string().min(1, "L'organisme est requis").max(200),
  issueDate: z.string().optional(),
  expiryDate: z.string().optional(),
  credentialUrl: z.url("URL invalide").optional(),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export type EducationFormData = z.infer<typeof educationSchema>;
export type CertificationFormData = z.infer<typeof certificationSchema>;
