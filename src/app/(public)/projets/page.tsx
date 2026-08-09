import { Container, Section, Card, CardTitle, Badge, Button } from '@/components/ui';
import { getPublishedProjects } from '@/modules/projects';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Projets',
  description: 'Mes projets et réalisations',
};

export default async function ProjetsPage() {
  const projects = await getPublishedProjects('fr');

  return (
    <Section>
      <Container>
        <h1 className="text-3xl font-bold mb-2">Projets</h1>
        <p className="text-muted-foreground mb-8">
          Découvrez mes projets et réalisations techniques.
        </p>

        {projects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {projects.map((project) => (
              <Card key={project.id} className="p-6 flex flex-col gap-4">
                <CardTitle>{project.title}</CardTitle>
                {project.description && (
                  <p className="text-muted-foreground">{project.description}</p>
                )}

                <div className="flex flex-wrap gap-2">
                  {(project.technologies as string[] || []).map((tech) => (
                    <Badge key={tech}>{tech}</Badge>
                  ))}
                </div>

                <div className="flex gap-3 mt-auto">
                  {project.githubUrl && (
                    <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                      <Button variant="secondary">GitHub</Button>
                    </a>
                  )}
                  {project.demoUrl && (
                    <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                      <Button>Demo</Button>
                    </a>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">Aucun projet publié pour le moment.</p>
        )}
      </Container>
    </Section>
  );
}
