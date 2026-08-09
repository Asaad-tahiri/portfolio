import {
  getPublishedEducation,
  getPublishedCertifications,
} from "@/modules/experiences/education-queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Formation",
  description: "Mon parcours académique et mes certifications",
};

function formatDate(date: string | null): string {
  if (!date) return "Présent";
  return new Date(date).toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });
}

export default async function FormationPage() {
  const [education, certifications] = await Promise.all([
    getPublishedEducation(),
    getPublishedCertifications(),
  ]);

  return (
    <section className="py-16">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <span className="section-label">Académique</span>
        <h1 className="mt-4 text-4xl sm:text-5xl font-bold text-navy-900">
          Formation
        </h1>

        {/* Education */}
        <div className="mt-12 space-y-6">
          {education.map((edu) => (
            <div
              key={edu.id}
              className="rounded-xl border border-sand-200 bg-white p-8 shadow-sm"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-navy-800">
                    {edu.degree}
                    {edu.field && ` — ${edu.field}`}
                  </h2>
                  <p className="text-navy-500 font-medium mt-1">
                    {edu.institution}
                  </p>
                </div>
                <span className="inline-flex items-center rounded-full bg-sand-100 px-3 py-1 text-xs font-medium text-navy-600 border border-sand-200 shrink-0">
                  {formatDate(edu.startDate)} — {formatDate(edu.endDate)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Certifications */}
        {certifications.length > 0 && (
          <>
            <h2 className="mt-16 text-2xl font-bold text-navy-900">
              Certifications
            </h2>
            <div className="mt-6 space-y-4">
              {certifications.map((cert) => (
                <div
                  key={cert.id}
                  className="rounded-xl border border-sand-200 bg-white p-6 shadow-sm"
                >
                  <h3 className="font-bold text-navy-800">{cert.name}</h3>
                  <p className="text-sm text-navy-500 mt-1">
                    {cert.issuer}
                    {cert.issueDate && ` — ${formatDate(cert.issueDate)}`}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
