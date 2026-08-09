'use client';

import { useActionState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { saveProfile, type ProfileActionState } from '@/modules/profile/actions';

interface ProfileFormProps {
  defaultValues: {
    fullName: string;
    title: string;
    email: string;
    phone: string;
    location: string;
    bio: string;
    summary: string;
  };
}

export default function ProfileForm({ defaultValues }: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState<ProfileActionState, FormData>(
    saveProfile,
    null
  );

  return (
    <Card className="p-6">
      <form action={formAction} className="space-y-4">
        {state?.success && (
          <div className="rounded-md bg-green-50 p-3 text-sm text-green-700 border border-green-200">
            {state.message}
          </div>
        )}

        {state?.success === false && state.errors?._form && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 border border-red-200">
            {state.errors._form.join(', ')}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="fullName" className="text-sm font-medium">
              Nom complet
            </label>
            <Input
              id="fullName"
              name="fullName"
              defaultValue={defaultValues.fullName}
              placeholder="Votre nom complet"
            />
            {state?.errors?.fullName && (
              <p className="text-xs text-red-600">{state.errors.fullName[0]}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium">
              Titre
            </label>
            <Input
              id="title"
              name="title"
              defaultValue={defaultValues.title}
              placeholder="Ex: Développeur Full Stack"
            />
            {state?.errors?.title && (
              <p className="text-xs text-red-600">{state.errors.title[0]}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={defaultValues.email}
              placeholder="votre@email.com"
            />
            {state?.errors?.email && (
              <p className="text-xs text-red-600">{state.errors.email[0]}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm font-medium">
              Téléphone
            </label>
            <Input
              id="phone"
              name="phone"
              defaultValue={defaultValues.phone}
              placeholder="+33 6 12 34 56 78"
            />
            {state?.errors?.phone && (
              <p className="text-xs text-red-600">{state.errors.phone[0]}</p>
            )}
          </div>

          <div className="space-y-2 md:col-span-2">
            <label htmlFor="location" className="text-sm font-medium">
              Localisation
            </label>
            <Input
              id="location"
              name="location"
              defaultValue={defaultValues.location}
              placeholder="Ville, Pays"
            />
            {state?.errors?.location && (
              <p className="text-xs text-red-600">{state.errors.location[0]}</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="bio" className="text-sm font-medium">
            Biographie
          </label>
          <Textarea
            id="bio"
            name="bio"
            defaultValue={defaultValues.bio}
            placeholder="Une courte biographie..."
            rows={3}
          />
          {state?.errors?.bio && (
            <p className="text-xs text-red-600">{state.errors.bio[0]}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="summary" className="text-sm font-medium">
            Résumé
          </label>
          <Textarea
            id="summary"
            name="summary"
            defaultValue={defaultValues.summary}
            placeholder="Un résumé de votre parcours..."
            rows={4}
          />
          {state?.errors?.summary && (
            <p className="text-xs text-red-600">{state.errors.summary[0]}</p>
          )}
        </div>

        <Button type="submit" disabled={isPending}>
          {isPending ? 'Enregistrement...' : 'Enregistrer'}
        </Button>
      </form>
    </Card>
  );
}
