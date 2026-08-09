'use server';

import { contactSchema } from '@/lib/validations/contact';
import { createContactMessage, getDefaultPortfolioId } from './queries';

export type ContactActionState = {
  success: boolean;
  message?: string;
  errors?: Record<string, string>;
} | null;

export async function submitContactForm(
  _prevState: ContactActionState,
  formData: FormData
): Promise<ContactActionState> {
  const raw = {
    name: formData.get('name') as string,
    email: formData.get('email') as string,
    subject: (formData.get('subject') as string) || undefined,
    message: formData.get('message') as string,
    honeypot: formData.get('website') as string || '',
  };

  // Honeypot check
  if (raw.honeypot && raw.honeypot.length > 0) {
    // Silently reject spam
    return { success: true, message: 'Message envoyé avec succès !' };
  }

  const parsed = contactSchema.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as string;
      if (!fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }
    return { success: false, errors: fieldErrors };
  }

  try {
    const portfolioId = await getDefaultPortfolioId();
    if (!portfolioId) {
      return { success: false, message: 'Configuration du portfolio introuvable.' };
    }

    await createContactMessage({
      portfolioId,
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });

    return { success: true, message: 'Message envoyé avec succès ! Je vous répondrai dans les plus brefs délais.' };
  } catch (error) {
    console.error('Error submitting contact form:', error);
    return { success: false, message: 'Une erreur est survenue. Veuillez réessayer.' };
  }
}
