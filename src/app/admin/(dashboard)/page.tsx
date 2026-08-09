import { Card, CardTitle } from "@/components/ui";
import { db } from "@/database/client";
import { skills, experiences, projects, contactMessages } from "@/database/schema";
import { eq, count } from "drizzle-orm";

export const dynamic = 'force-dynamic';

export const metadata = {
  title: "Tableau de bord — Administration",
};

export default async function AdminDashboardPage() {
  const [skillsCount, experiencesCount, projectsCount, messagesCount] = await Promise.all([
    db.select({ value: count() }).from(skills).where(eq(skills.isPublished, true)),
    db.select({ value: count() }).from(experiences).where(eq(experiences.isPublished, true)),
    db.select({ value: count() }).from(projects).where(eq(projects.isPublished, true)),
    db.select({ value: count() }).from(contactMessages).where(eq(contactMessages.status, "unread")),
  ]);

  const stats = [
    { label: "Compétences", count: skillsCount[0]?.value ?? 0, sublabel: "publiées" },
    { label: "Expériences", count: experiencesCount[0]?.value ?? 0, sublabel: "publiées" },
    { label: "Projets", count: projectsCount[0]?.value ?? 0, sublabel: "publiés" },
    { label: "Messages", count: messagesCount[0]?.value ?? 0, sublabel: "non lus" },
  ];

  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold text-gray-900">Tableau de bord</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardTitle as="h3">{stat.label}</CardTitle>
            <p className="mt-2 text-3xl font-bold text-accent-600">{stat.count}</p>
            <p className="text-sm text-gray-500">{stat.sublabel}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
