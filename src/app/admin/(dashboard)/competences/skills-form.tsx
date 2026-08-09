'use client';

import { useState, useTransition } from 'react';
import { Input, Button, Card, CardTitle, Badge } from '@/components/ui';
import { saveSkills } from '@/modules/skills/actions';
import type { AdminSkillCategory } from '@/modules/skills/actions';

interface Skill {
  id: string;
  name: string;
  isPublished: boolean;
  sortOrder: number;
}

interface Category {
  id: string;
  name: string;
  sortOrder: number;
  skills: Skill[];
}

function createEmptyCategory(sortOrder: number): Category {
  return {
    id: crypto.randomUUID(),
    name: '',
    sortOrder,
    skills: [],
  };
}

function createEmptySkill(sortOrder: number): Skill {
  return {
    id: crypto.randomUUID(),
    name: '',
    isPublished: true,
    sortOrder,
  };
}

function mapInitialData(data: AdminSkillCategory[]): Category[] {
  return data.map((cat) => ({
    id: cat.id,
    name: cat.name,
    sortOrder: cat.sortOrder,
    skills: cat.skills.map((s) => ({
      id: s.id,
      name: s.name,
      isPublished: s.isPublished,
      sortOrder: s.sortOrder,
    })),
  }));
}

interface SkillsManagerProps {
  initialData: AdminSkillCategory[];
}

export default function SkillsManager({ initialData }: SkillsManagerProps) {
  const [categories, setCategories] = useState<Category[]>(
    initialData.length > 0 ? mapInitialData(initialData) : [createEmptyCategory(0)]
  );
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const addCategory = () => {
    setCategories([...categories, createEmptyCategory(categories.length)]);
  };

  const removeCategory = (categoryId: string) => {
    setCategories(
      categories
        .filter((c) => c.id !== categoryId)
        .map((c, i) => ({ ...c, sortOrder: i }))
    );
  };

  const updateCategoryName = (categoryId: string, name: string) => {
    setCategories(
      categories.map((c) => (c.id === categoryId ? { ...c, name } : c))
    );
  };

  const addSkill = (categoryId: string) => {
    setCategories(
      categories.map((c) =>
        c.id === categoryId
          ? { ...c, skills: [...c.skills, createEmptySkill(c.skills.length)] }
          : c
      )
    );
  };

  const removeSkill = (categoryId: string, skillId: string) => {
    setCategories(
      categories.map((c) =>
        c.id === categoryId
          ? {
              ...c,
              skills: c.skills
                .filter((s) => s.id !== skillId)
                .map((s, i) => ({ ...s, sortOrder: i })),
            }
          : c
      )
    );
  };

  const updateSkill = (
    categoryId: string,
    skillId: string,
    field: keyof Pick<Skill, 'name' | 'isPublished'>,
    value: string | boolean
  ) => {
    setCategories(
      categories.map((c) =>
        c.id === categoryId
          ? {
              ...c,
              skills: c.skills.map((s) =>
                s.id === skillId ? { ...s, [field]: value } : s
              ),
            }
          : c
      )
    );
  };

  const handleSave = () => {
    setMessage(null);

    const payload = categories.map((cat, catIndex) => ({
      name: cat.name,
      sortOrder: catIndex,
      skills: cat.skills.map((skill, skillIndex) => ({
        name: skill.name,
        isPublished: skill.isPublished,
        sortOrder: skillIndex,
      })),
    }));

    const formData = new FormData();
    formData.set('data', JSON.stringify(payload));

    startTransition(async () => {
      const result = await saveSkills(formData);
      if (result.success) {
        setMessage({ type: 'success', text: 'Compétences sauvegardées avec succès !' });
      } else {
        setMessage({ type: 'error', text: result.error });
      }
    });
  };

  return (
    <div className="space-y-6">
      {message && (
        <div
          className={`p-4 rounded-md ${
            message.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {categories.map((category) => (
        <Card key={category.id} className="p-6">
          <div className="flex items-center justify-between mb-4">
            <CardTitle className="flex-1 mr-4">
              <Input
                value={category.name}
                onChange={(e) => updateCategoryName(category.id, e.target.value)}
                placeholder="Nom de la catégorie"
              />
            </CardTitle>
            <Badge className="mr-2">{category.skills.length} compétence(s)</Badge>
            <Button
              variant="danger"
              size="sm"
              onClick={() => removeCategory(category.id)}
            >
              Supprimer la catégorie
            </Button>
          </div>

          <div className="space-y-3 ml-4">
            {category.skills.map((skill) => (
              <div key={skill.id} className="flex items-center gap-3">
                <Input
                  value={skill.name}
                  onChange={(e) =>
                    updateSkill(category.id, skill.id, 'name', e.target.value)
                  }
                  placeholder="Nom de la compétence"
                  className="flex-1"
                />
                <label className="flex items-center gap-1 text-sm whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={skill.isPublished}
                    onChange={(e) =>
                      updateSkill(category.id, skill.id, 'isPublished', e.target.checked)
                    }
                  />
                  Publié
                </label>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => removeSkill(category.id, skill.id)}
                >
                  Supprimer
                </Button>
              </div>
            ))}
          </div>

          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => addSkill(category.id)}
          >
            + Ajouter une compétence
          </Button>
        </Card>
      ))}

      <Button variant="secondary" onClick={addCategory}>
        + Ajouter une catégorie
      </Button>

      <div className="pt-4">
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? 'Sauvegarde en cours...' : 'Sauvegarder'}
        </Button>
      </div>
    </div>
  );
}
