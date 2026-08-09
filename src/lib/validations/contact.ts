import { z } from "zod/v4";

export const contactSchema = z.object({
  name: z.string().min(1, "Le nom est requis").max(100),
  email: z.email("Email invalide"),
  subject: z.string().max(200).optional(),
  message: z
    .string()
    .min(10, "Le message doit contenir au moins 10 caractères")
    .max(5000, "Le message ne peut pas dépasser 5000 caractères"),
  honeypot: z.string().max(0).optional(),
});

export type ContactFormData = z.infer<typeof contactSchema>;
