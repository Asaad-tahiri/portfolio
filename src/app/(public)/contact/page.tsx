import { Container, Section, Card } from '@/components/ui';
import { getPublishedProfile } from '@/modules/profile';
import { ContactForm } from './contact-form';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact',
  description: 'Me contacter',
};

export default async function ContactPage() {
  const profile = await getPublishedProfile('fr');

  return (
    <Section>
      <Container>
        <h1 className="text-3xl font-bold mb-8 text-center lg:text-left">
          Me contacter
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left side: Contact form */}
          <div className="lg:col-span-2">
            <ContactForm email={profile?.email} />
          </div>

          {/* Right side: Contact info */}
          <div className="lg:col-span-1">
            <Card>
              <div className="p-6 space-y-6">
                <h2 className="text-xl font-semibold">Informations de contact</h2>

                <div>
                  <h3 className="font-medium mb-1">Email</h3>
                  {profile?.email ? (
                    <a
                      href={`mailto:${profile.email}`}
                      className="text-muted-foreground hover:text-foreground underline"
                    >
                      {profile.email}
                    </a>
                  ) : (
                    <p className="text-muted-foreground">Non renseigné</p>
                  )}
                </div>

                <div>
                  <h3 className="font-medium mb-1">Localisation</h3>
                  <p className="text-muted-foreground">
                    {profile?.location || 'France'}
                  </p>
                </div>

                <div>
                  <h3 className="font-medium mb-1">Disponibilité</h3>
                  <p className="text-muted-foreground">
                    Disponible pour des projets freelance et des collaborations.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </Container>
    </Section>
  );
}
