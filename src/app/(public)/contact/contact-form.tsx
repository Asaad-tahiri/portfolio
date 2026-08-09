'use client';

import { useActionState } from 'react';
import { Card, Input, Textarea, Button } from '@/components/ui';
import { submitContactForm } from '@/modules/contact/actions';
import type { ContactActionState } from '@/modules/contact/actions';

const initialState: ContactActionState = null;

export function ContactForm({ email }: { email?: string | null }) {
  const [state, formAction, isPending] = useActionState(submitContactForm, initialState);

  return (
    <Card>
      {state?.success && (
        <div className="mx-6 mt-6 rounded-md bg-green-50 border border-green-200 p-4">
          <p className="text-sm text-green-800">{state.message}</p>
        </div>
      )}
      {state && !state.success && state.message && (
        <div className="mx-6 mt-6 rounded-md bg-red-50 border border-red-200 p-4">
          <p className="text-sm text-red-800">{state.message}</p>
        </div>
      )}

      <form action={formAction} className="space-y-4 p-6">
        {/* Honeypot field */}
        <div className="hidden" aria-hidden="true">
          <Input
            name="website"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div>
          <label htmlFor="name" className="block text-sm font-medium mb-1">
            Nom <span className="text-red-500">*</span>
          </label>
          <Input
            id="name"
            name="name"
            placeholder="Votre nom"
            required
          />
          {state?.errors?.name && (
            <p className="text-red-500 text-sm mt-1">{state.errors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-1">
            Email <span className="text-red-500">*</span>
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="votre@email.com"
            required
          />
          {state?.errors?.email && (
            <p className="text-red-500 text-sm mt-1">{state.errors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="subject" className="block text-sm font-medium mb-1">
            Sujet <span className="text-muted-foreground text-xs">(optionnel)</span>
          </label>
          <Input
            id="subject"
            name="subject"
            placeholder="Sujet de votre message"
          />
        </div>

        <div>
          <label htmlFor="message" className="block text-sm font-medium mb-1">
            Message <span className="text-red-500">*</span>
          </label>
          <Textarea
            id="message"
            name="message"
            placeholder="Votre message..."
            rows={5}
            required
          />
          {state?.errors?.message && (
            <p className="text-red-500 text-sm mt-1">{state.errors.message}</p>
          )}
        </div>

        <Button type="submit" disabled={isPending}>
          {isPending ? 'Envoi en cours...' : 'Envoyer le message'}
        </Button>
      </form>

      <p className="px-6 pb-6 text-sm text-muted-foreground">
        {email ? (
          <>
            Vous pouvez aussi me contacter directement par email :{' '}
            <a href={`mailto:${email}`} className="underline hover:text-foreground">
              {email}
            </a>
          </>
        ) : (
          <>Vous pouvez aussi me contacter directement par email.</>
        )}
      </p>
    </Card>
  );
}
