'use client';

import { useState, useTransition } from 'react';
import { Input, Textarea, Button, Card, CardTitle, Badge } from '@/components/ui';
import { saveExperiences } from '@/modules/experiences/actions';

export interface ExperienceData {
  id?: string;
  company: string;
  companyUrl: string | null;
  companyLogo: string | null;
  startDate: string;
  endDate: string | null;
  isPublished: boolean;
  sortOrder: number;
  role: string | null;
  description: string | null;
  achievements: string | null;
}

interface ExperiencesManagerProps {
  initialData: ExperienceData[];
}

export default function ExperiencesManager({ initialData }: ExperiencesManagerProps) {
  const [experiences, setExperiences] = useState<ExperienceData[]>(initialData);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const addExperience = () => {
    setExperiences([
      ...experiences,
      {
        company: '',
        companyUrl: null,
        companyLogo: null,
        startDate: '',
        endDate: null,
        isPublished: true,
        sortOrder: experiences.length,
        role: '',
        description: '',
        achievements: '',
      },
    ]);
  };

  const updateExperience = (index: number, field: keyof ExperienceData, value: string | boolean | number | null) => {
    setExperiences(
      experiences.map((exp, i) => (i === index ? { ...exp, [field]: value } : exp)),
    );
  };

  const removeExperience = (index: number) => {
    setExperiences(experiences.filter((_, i) => i !== index));
  };

  const togglePublished = (index: number) => {
    setExperiences(
      experiences.map((exp, i) =>
        i === index ? { ...exp, isPublished: !exp.isPublished } : exp,
      ),
    );
  };

  const handleSave = () => {
    setMessage(null);

    const payload = experiences.map((exp, i) => ({
      id: exp.id,
      company: exp.company,
      companyUrl: exp.companyUrl || undefined,
      role: exp.role || '',
      description: exp.description || undefined,
      achievements: exp.achievements || undefined,
      startDate: exp.startDate,
      endDate: exp.endDate || undefined,
      isPublished: exp.isPublished,
      sortOrder: i,
    }));

    const formData = new FormData();
    formData.set('experiences', JSON.stringify(payload));

    startTransition(async () => {
      const result = await saveExperiences(formData);
      if (result.success) {
        setMessage({ type: 'success', text: 'Expériences sauvegardées avec succès !' });
      } else {
        setMessage({ type: 'error', text: result.error });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button onClick={addExperience}>Ajouter une expérience</Button>
        {experiences.length > 0 && (
          <Button onClick={handleSave} disabled={isPending}>
            {isPending ? 'Sauvegarde...' : 'Sauvegarder'}
          </Button>
        )}
      </div>

      {message && (
        <div
          className={`rounded-md p-4 text-sm ${
            message.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
          role="alert"
        >
          {message.text}
        </div>
      )}

      {experiences.length === 0 && (
        <p className="text-sm text-gray-500">Aucune expérience. Cliquez sur &quot;Ajouter&quot; pour commencer.</p>
      )}

      {experiences.map((experience, index) => (
        <Card key={experience.id ?? `new-${index}`} className="space-y-4">
          <div className="flex items-center justify-between">
            <CardTitle>
              {experience.company || 'Nouvelle expérience'}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge
                className="cursor-pointer"
                onClick={() => togglePublished(index)}
              >
                {experience.isPublished ? 'Publiée' : 'Masquée'}
              </Badge>
              <Button variant="danger" onClick={() => removeExperience(index)}>
                Supprimer
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Entreprise *</span>
              <Input
                value={experience.company}
                onChange={(e) => updateExperience(index, 'company', e.target.value)}
                placeholder="Nom de l'entreprise"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-gray-700">URL de l&apos;entreprise</span>
              <Input
                type="url"
                value={experience.companyUrl ?? ''}
                onChange={(e) => updateExperience(index, 'companyUrl', e.target.value || null)}
                placeholder="https://example.com"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-gray-700">Rôle *</span>
              <Input
                value={experience.role ?? ''}
                onChange={(e) => updateExperience(index, 'role', e.target.value)}
                placeholder="Poste occupé"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-gray-700">Date de début *</span>
              <Input
                type="date"
                value={experience.startDate}
                onChange={(e) => updateExperience(index, 'startDate', e.target.value)}
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-gray-700">Date de fin</span>
              <Input
                type="date"
                value={experience.endDate ?? ''}
                onChange={(e) => updateExperience(index, 'endDate', e.target.value || null)}
              />
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-gray-700">Description</span>
            <Textarea
              value={experience.description ?? ''}
              onChange={(e) => updateExperience(index, 'description', e.target.value)}
              placeholder="Description de l'expérience"
              rows={3}
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-gray-700">Réalisations</span>
            <Textarea
              value={experience.achievements ?? ''}
              onChange={(e) => updateExperience(index, 'achievements', e.target.value)}
              placeholder="Réalisations clés (une par ligne)"
              rows={3}
            />
          </label>
        </Card>
      ))}

      {experiences.length > 0 && (
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={isPending}>
            {isPending ? 'Sauvegarde...' : 'Sauvegarder'}
          </Button>
        </div>
      )}
    </div>
  );
}
