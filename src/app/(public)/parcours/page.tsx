import { getPublishedExperiences } from "@/modules/experiences";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Parcours",
  description: "Mon parcours professionnel et mes expériences",
};

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });
}

export default async function ParcoursPage() {
  const experiences = await getPublishedExperiences("fr");

  return (
    <section className="py-16">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <span className="section-label">Expériences</span>
        <h1 className="mt-4 text-4xl sm:text-5xl font-bold text-navy-900">
          Parcours
        </h1>
        <p className="mt-4 text-lg text-text-secondary max-w-2xl">
          Mon parcours professionnel et mes expériences marquantes.
        </p>

        <div className="mt-12 space-y-8">
          {experiences.length > 0 ? (
            experiences.map((exp) => (
              <div
                key={exp.id}
                className="rounded-xl border border-sand-200 bg-white p-8 shadow-sm"
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-navy-800">
                      {exp.role}
                    </h2>
                    <p className="text-navy-500 font-medium">{exp.company}</p>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-sand-100 px-3 py-1 text-xs font-medium text-navy-600 border border-sand-200">
                    {formatDate(exp.startDate)} —{" "}
                    {exp.endDate ? formatDate(exp.endDate) : "Présent"}
                  </span>
                </div>

                {exp.description && (
                  <p className="text-text-secondary leading-relaxed">
                    {exp.description}
                  </p>
                )}

                {exp.achievements && (
                  <ul className="mt-4 space-y-2">
                    {exp.achievements
                      .split("\n")
                      .filter((a) => a.trim())
                      .map((achievement, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-sm text-text-secondary"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-navy-400 shrink-0" />
                          {achievement.trim()}
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            ))
          ) : (
            <p className="text-text-muted">
              Aucune expérience publiée pour le moment.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
