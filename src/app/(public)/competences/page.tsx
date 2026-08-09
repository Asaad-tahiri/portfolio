import { getPublishedSkills } from "@/modules/skills";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Compétences",
  description: "Mes compétences techniques et professionnelles",
};

export default async function CompetencesPage() {
  const skills = await getPublishedSkills();

  return (
    <section className="py-16">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <span className="section-label">Expertise</span>
        <h1 className="mt-4 text-4xl sm:text-5xl font-bold text-navy-900">
          Compétences
        </h1>
        <p className="mt-4 text-lg text-text-secondary max-w-2xl">
          Un aperçu de mes compétences techniques organisées par domaine.
        </p>

        <div className="mt-12 space-y-10">
          {skills.map((category) => (
            <div key={category.id}>
              <h2 className="text-xl font-bold text-navy-800 mb-4">
                {category.name}
              </h2>
              <div className="flex flex-wrap gap-3">
                {category.skills.map((skill) => (
                  <span
                    key={skill.id}
                    className="rounded-full border border-sand-200 bg-white px-4 py-2 text-sm font-medium text-navy-700 shadow-sm"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
