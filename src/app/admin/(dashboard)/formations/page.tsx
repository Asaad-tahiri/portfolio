import { Metadata } from 'next';
import FormationsManager from './formations-form';
import { getAdminEducation, getAdminCertifications } from '@/modules/experiences/education-actions';

export const metadata: Metadata = {
  title: 'Formations — Administration',
};

export default async function FormationsPage() {
  const [dbEducations, dbCertifications] = await Promise.all([
    getAdminEducation(),
    getAdminCertifications(),
  ]);

  const initialEducations = dbEducations.map((e) => ({
    id: e.id,
    institution: e.institution,
    degree: e.degree,
    field: e.field ?? '',
    startDate: e.startDate ?? '',
    endDate: e.endDate ?? '',
    isPublished: e.isPublished,
    sortOrder: e.sortOrder,
  }));

  const initialCertifications = dbCertifications.map((c) => ({
    id: c.id,
    name: c.name,
    issuer: c.issuer,
    issueDate: c.issueDate ?? '',
    expiryDate: c.expiryDate ?? '',
    credentialUrl: c.credentialUrl ?? '',
    isPublished: c.isPublished,
    sortOrder: c.sortOrder,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Formations et certifications</h1>
      <FormationsManager
        initialEducations={initialEducations}
        initialCertifications={initialCertifications}
      />
    </div>
  );
}
