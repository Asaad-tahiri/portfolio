import { Metadata } from 'next';
import SkillsManager from './skills-form';
import { getAdminSkills } from '@/modules/skills/actions';

export const metadata: Metadata = {
  title: 'Compétences — Administration',
};

export default async function CompetencesPage() {
  const initialData = await getAdminSkills();

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Compétences</h1>
      <SkillsManager initialData={initialData} />
    </div>
  );
}
