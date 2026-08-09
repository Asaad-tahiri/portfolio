import type { Metadata } from 'next';
import ExperiencesManager from './experiences-form';
import { getAdminExperiences } from '@/modules/experiences/actions';

export const metadata: Metadata = {
  title: 'Expériences — Administration',
};

export default async function ExperiencesPage() {
  const experiences = await getAdminExperiences();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Expériences</h1>
      <ExperiencesManager initialData={experiences} />
    </div>
  );
}
