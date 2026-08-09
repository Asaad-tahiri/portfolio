'use client';

import { useState, useTransition } from 'react';
import { Input, Textarea, Button, Card, CardTitle, Badge } from '@/components/ui';
import { saveProjects } from '@/modules/projects/actions';

interface Project {
  id: string;
  slug: string;
  title: string;
  description: string;
  highlights: string;
  thumbnailUrl: string;
  demoUrl: string;
  technologies: string[];
  isPublished: boolean;
  isFeatured: boolean;
  sortOrder: number;
}

interface ProjectsManagerProps {
  initialProjects: Project[];
}

export default function ProjectsManager({ initialProjects }: ProjectsManagerProps) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [techInputs, setTechInputs] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const addProject = () => {
    const newProject: Project = {
      id: crypto.randomUUID(),
      slug: '',
      title: '',
      description: '',
      highlights: '',
      thumbnailUrl: '',
      demoUrl: '',
      technologies: [],
      isPublished: false,
      isFeatured: false,
      sortOrder: projects.length,
    };
    setProjects([...projects, newProject]);
  };

  const updateProject = (id: string, field: keyof Project, value: unknown) => {
    setProjects(
      projects.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const removeProject = (id: string) => {
    setProjects(projects.filter((p) => p.id !== id));
    setTechInputs((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const addTechnology = (projectId: string) => {
    const input = techInputs[projectId]?.trim();
    if (!input) return;

    const newTechs = input.split(',').map((t) => t.trim()).filter(Boolean);
    setProjects(
      projects.map((p) =>
        p.id === projectId
          ? { ...p, technologies: [...p.technologies, ...newTechs] }
          : p
      )
    );
    setTechInputs((prev) => ({ ...prev, [projectId]: '' }));
  };

  const removeTechnology = (projectId: string, index: number) => {
    setProjects(
      projects.map((p) =>
        p.id === projectId
          ? { ...p, technologies: p.technologies.filter((_, i) => i !== index) }
          : p
      )
    );
  };

  const handleSave = () => {
    setMessage(null);
    startTransition(async () => {
      const payload = projects.map((p, i) => ({
        slug: p.slug,
        title: p.title,
        description: p.description || undefined,
        highlights: p.highlights || undefined,
        thumbnailUrl: p.thumbnailUrl || undefined,
        demoUrl: p.demoUrl || undefined,
        technologies: p.technologies,
        isPublished: p.isPublished,
        isFeatured: p.isFeatured,
        sortOrder: i,
      }));

      const formData = new FormData();
      formData.set('projects', JSON.stringify(payload));

      const result = await saveProjects(formData);

      if (result.success) {
        setMessage({ type: 'success', text: 'Projets sauvegardés avec succès !' });
      } else {
        setMessage({ type: 'error', text: result.error });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button onClick={addProject}>Ajouter un projet</Button>
        {message && (
          <p className={`text-sm ${message.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
            {message.text}
          </p>
        )}
      </div>

      {projects.map((project) => (
        <Card key={project.id} className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <CardTitle>{project.title || 'Nouveau projet'}</CardTitle>
            <div className="flex gap-2">
              <Badge variant={project.isPublished ? 'success' : 'warning'}>
                {project.isPublished ? 'Publié' : 'Brouillon'}
              </Badge>
              {project.isFeatured && <Badge>Mis en avant</Badge>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Titre</label>
              <Input
                value={project.title}
                onChange={(e) => updateProject(project.id, 'title', e.target.value)}
                placeholder="Titre du projet"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Slug</label>
              <Input
                value={project.slug}
                onChange={(e) => updateProject(project.id, 'slug', e.target.value)}
                placeholder="slug-du-projet"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <Textarea
              value={project.description}
              onChange={(e) => updateProject(project.id, 'description', e.target.value)}
              placeholder="Description du projet"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Points forts</label>
            <Textarea
              value={project.highlights}
              onChange={(e) => updateProject(project.id, 'highlights', e.target.value)}
              placeholder="Points forts du projet"
              rows={2}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Technologies</label>
            <div className="flex gap-2 mb-2">
              <Input
                value={techInputs[project.id] || ''}
                onChange={(e) =>
                  setTechInputs((prev) => ({ ...prev, [project.id]: e.target.value }))
                }
                placeholder="React, TypeScript, ..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTechnology(project.id);
                  }
                }}
              />
              <Button onClick={() => addTechnology(project.id)}>Ajouter</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech, index) => (
                <Badge
                  key={index}
                  className="cursor-pointer"
                  onClick={() => removeTechnology(project.id, index)}
                >
                  {tech} ×
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">URL miniature</label>
              <Input
                value={project.thumbnailUrl}
                onChange={(e) => updateProject(project.id, 'thumbnailUrl', e.target.value)}
                placeholder="https://example.com/image.jpg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">URL de démo</label>
              <Input
                value={project.demoUrl}
                onChange={(e) => updateProject(project.id, 'demoUrl', e.target.value)}
                placeholder="https://example.com"
              />
            </div>
          </div>

          <div className="flex gap-6">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={project.isPublished}
                onChange={(e) => updateProject(project.id, 'isPublished', e.target.checked)}
              />
              <span className="text-sm">Publié</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={project.isFeatured}
                onChange={(e) => updateProject(project.id, 'isFeatured', e.target.checked)}
              />
              <span className="text-sm">Mis en avant</span>
            </label>
          </div>

          <div className="flex justify-end">
            <Button variant="danger" onClick={() => removeProject(project.id)}>
              Supprimer
            </Button>
          </div>
        </Card>
      ))}

      {projects.length > 0 && (
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? 'Sauvegarde...' : 'Sauvegarder'}
        </Button>
      )}
    </div>
  );
}
