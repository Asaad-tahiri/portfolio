'use client';

import { useState, useTransition } from 'react';
import { Input, Button, Card, CardTitle } from '@/components/ui';
import { saveFormations } from '@/modules/experiences/education-actions';

interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  isPublished: boolean;
  sortOrder: number;
}

interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate: string;
  credentialUrl: string;
  isPublished: boolean;
  sortOrder: number;
}

interface FormationsManagerProps {
  initialEducations: Education[];
  initialCertifications: Certification[];
}

export default function FormationsManager({
  initialEducations,
  initialCertifications,
}: FormationsManagerProps) {
  const [educations, setEducations] = useState<Education[]>(initialEducations);
  const [certifications, setCertifications] = useState<Certification[]>(initialCertifications);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const addEducation = () => {
    setEducations((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        institution: '',
        degree: '',
        field: '',
        startDate: '',
        endDate: '',
        isPublished: true,
        sortOrder: prev.length,
      },
    ]);
  };

  const removeEducation = (id: string) => {
    setEducations((prev) => prev.filter((e) => e.id !== id));
  };

  const updateEducation = (id: string, field: keyof Education, value: string | boolean) => {
    setEducations((prev) =>
      prev.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
  };

  const addCertification = () => {
    setCertifications((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: '',
        issuer: '',
        issueDate: '',
        expiryDate: '',
        credentialUrl: '',
        isPublished: true,
        sortOrder: prev.length,
      },
    ]);
  };

  const removeCertification = (id: string) => {
    setCertifications((prev) => prev.filter((c) => c.id !== id));
  };

  const updateCertification = (id: string, field: keyof Certification, value: string | boolean) => {
    setCertifications((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  const handleSave = () => {
    setMessage(null);
    startTransition(async () => {
      const payload = {
        educations: educations.map((e, i) => ({
          institution: e.institution,
          degree: e.degree,
          field: e.field || undefined,
          startDate: e.startDate,
          endDate: e.endDate || undefined,
          isPublished: e.isPublished,
          sortOrder: i,
        })),
        certifications: certifications.map((c, i) => ({
          name: c.name,
          issuer: c.issuer,
          issueDate: c.issueDate || undefined,
          expiryDate: c.expiryDate || undefined,
          credentialUrl: c.credentialUrl || undefined,
          isPublished: c.isPublished,
          sortOrder: i,
        })),
      };

      const formData = new FormData();
      formData.set('formations', JSON.stringify(payload));

      const result = await saveFormations(formData);

      if (result.success) {
        setMessage({ type: 'success', text: 'Formations sauvegardées avec succès !' });
      } else {
        setMessage({ type: 'error', text: result.error });
      }
    });
  };

  return (
    <div className="space-y-8">
      {message && (
        <p className={`text-sm ${message.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
          {message.text}
        </p>
      )}

      {/* Section Formations */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Formations</h2>
          <Button type="button" onClick={addEducation}>
            Ajouter une formation
          </Button>
        </div>

        {educations.map((education) => (
          <Card key={education.id} className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <CardTitle>Formation</CardTitle>
              <Button
                type="button"
                variant="danger"
                onClick={() => removeEducation(education.id)}
              >
                Supprimer
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Établissement</label>
                <Input
                  value={education.institution}
                  onChange={(e) =>
                    updateEducation(education.id, 'institution', e.target.value)
                  }
                  placeholder="Nom de l'établissement"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Diplôme</label>
                <Input
                  value={education.degree}
                  onChange={(e) =>
                    updateEducation(education.id, 'degree', e.target.value)
                  }
                  placeholder="Diplôme obtenu"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Domaine</label>
                <Input
                  value={education.field}
                  onChange={(e) =>
                    updateEducation(education.id, 'field', e.target.value)
                  }
                  placeholder="Domaine d'étude"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Date de début</label>
                <Input
                  type="date"
                  value={education.startDate}
                  onChange={(e) =>
                    updateEducation(education.id, 'startDate', e.target.value)
                  }
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Date de fin</label>
                <Input
                  type="date"
                  value={education.endDate}
                  onChange={(e) =>
                    updateEducation(education.id, 'endDate', e.target.value)
                  }
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={education.isPublished}
                    onChange={(e) =>
                      updateEducation(education.id, 'isPublished', e.target.checked)
                    }
                  />
                  <span className="text-sm">Publié</span>
                </label>
              </div>
            </div>
          </Card>
        ))}
      </section>

      {/* Section Certifications */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Certifications</h2>
          <Button type="button" onClick={addCertification}>
            Ajouter une certification
          </Button>
        </div>

        {certifications.map((certification) => (
          <Card key={certification.id} className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <CardTitle>Certification</CardTitle>
              <Button
                type="button"
                variant="danger"
                onClick={() => removeCertification(certification.id)}
              >
                Supprimer
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Nom</label>
                <Input
                  value={certification.name}
                  onChange={(e) =>
                    updateCertification(certification.id, 'name', e.target.value)
                  }
                  placeholder="Nom de la certification"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Organisme</label>
                <Input
                  value={certification.issuer}
                  onChange={(e) =>
                    updateCertification(certification.id, 'issuer', e.target.value)
                  }
                  placeholder="Organisme émetteur"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Date d&apos;obtention</label>
                <Input
                  type="date"
                  value={certification.issueDate}
                  onChange={(e) =>
                    updateCertification(certification.id, 'issueDate', e.target.value)
                  }
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Date d&apos;expiration</label>
                <Input
                  type="date"
                  value={certification.expiryDate}
                  onChange={(e) =>
                    updateCertification(certification.id, 'expiryDate', e.target.value)
                  }
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">URL du certificat</label>
                <Input
                  value={certification.credentialUrl}
                  onChange={(e) =>
                    updateCertification(certification.id, 'credentialUrl', e.target.value)
                  }
                  placeholder="https://..."
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={certification.isPublished}
                    onChange={(e) =>
                      updateCertification(certification.id, 'isPublished', e.target.checked)
                    }
                  />
                  <span className="text-sm">Publié</span>
                </label>
              </div>
            </div>
          </Card>
        ))}
      </section>

      {/* Bouton Sauvegarder */}
      <div className="flex justify-end">
        <Button type="button" onClick={handleSave} disabled={isPending}>
          {isPending ? 'Sauvegarde...' : 'Sauvegarder'}
        </Button>
      </div>
    </div>
  );
}
