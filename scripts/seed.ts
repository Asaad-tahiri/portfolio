import 'dotenv/config';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from '../src/database/schema';

const {
  portfolios,
  profiles,
  profileTranslations,
  skillCategories,
  skills,
  experiences,
  experienceTranslations,
  educations,
  certifications,
  projects,
  projectTranslations,
  socialLinks,
} = schema;

async function seed() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL not set');
  }

  const client = postgres(connectionString);
  const db = drizzle(client, { schema });

  console.log('🌱 Seeding database...\n');

  // --- 1. Portfolio ---
  const [portfolio] = await db
    .insert(portfolios)
    .values({
      defaultLocale: 'fr',
      isPublished: true,
    })
    .returning({ id: portfolios.id });

  const portfolioId = portfolio.id;
  console.log('✅ Portfolio created');

  // --- 2. Profile ---
  const [profile] = await db
    .insert(profiles)
    .values({
      portfolioId,
      email: 'asaad.tahiri@enim.ac.ma',
      phone: '+212 767 501 396',
      location: 'Rabat, Maroc',
    })
    .returning({ id: profiles.id });

  await db.insert(profileTranslations).values({
    profileId: profile.id,
    locale: 'fr',
    fullName: 'Asaad Tahiri',
    title: 'Élève ingénieur en Systèmes d\'Information & Production — ENSMR',
    bio: 'Élève ingénieur à l\'École Nationale Supérieure des Mines de Rabat, passionné par les systèmes d\'information, la cybersécurité et le développement logiciel. Je conçois des solutions techniques complètes alliant rigueur méthodologique et capacité d\'analyse systémique.',
    summary: 'Étudiant en cycle ingénieur à l\'ENSMR, spécialité Systèmes d\'Information et de Production. Compétences en développement web full-stack, data science, machine learning et cybersécurité. Expérience en détection d\'intrusion réseau par apprentissage automatique (stage UM6P). Recherche d\'opportunités en systèmes d\'information et transformation digitale.',
  });

  console.log('✅ Profile created');

  // --- 3. Social Links ---
  await db.insert(socialLinks).values([
    {
      portfolioId,
      platform: 'github',
      url: 'https://github.com/Asaad-tahiri',
      label: 'GitHub',
      sortOrder: 0,
    },
  ]);

  console.log('✅ Social links created');

  // --- 4. Skill Categories & Skills ---
  const skillsData = [
    {
      name: 'Développement & Méthodes',
      sortOrder: 0,
      skills: ['Java', 'Python', 'C', 'POO', 'UML'],
    },
    {
      name: 'Web & Infrastructure',
      sortOrder: 1,
      skills: ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'PHP', 'Angular', 'Node.js', 'MongoDB'],
    },
    {
      name: 'Cybersécurité & Réseaux',
      sortOrder: 2,
      skills: [
        'Modèles OSI et TCP/IP',
        'Adressage IP',
        'Principes de sécurité réseau',
        'Bases de cryptographie',
        'Sécurité UNIX/Linux',
        'Pare-feu et contrôle d\'accès',
      ],
    },
    {
      name: 'Machine Learning',
      sortOrder: 3,
      skills: [
        'Apprentissage supervisé et non supervisé',
        'Régression et classification',
        'Réseaux de neurones',
        'Détection d\'objets (YOLO)',
        'Traitement d\'images',
      ],
    },
    {
      name: 'Data & Gestion',
      sortOrder: 4,
      skills: ['SQL', 'Recherche opérationnelle'],
    },
    {
      name: 'Outils',
      sortOrder: 5,
      skills: ['Git', 'Linux', 'GitHub'],
    },
  ];

  for (const cat of skillsData) {
    const [category] = await db
      .insert(skillCategories)
      .values({
        portfolioId,
        name: cat.name,
        sortOrder: cat.sortOrder,
      })
      .returning({ id: skillCategories.id });

    for (let i = 0; i < cat.skills.length; i++) {
      await db.insert(skills).values({
        categoryId: category.id,
        name: cat.skills[i],
        isPublished: true,
        sortOrder: i,
      });
    }
  }

  console.log('✅ Skills created (6 categories)');

  // --- 5. Experiences ---
  const [exp1] = await db
    .insert(experiences)
    .values({
      portfolioId,
      company: 'UM6P (Université Mohammed VI Polytechnique)',
      startDate: '2026-07-01',
      endDate: null,
      isPublished: true,
      sortOrder: 0,
    })
    .returning({ id: experiences.id });

  await db.insert(experienceTranslations).values({
    experienceId: exp1.id,
    locale: 'fr',
    role: 'Stage — Détection d\'intrusion réseau par Machine Learning',
    description:
      'Conception et validation d\'un système hybride de détection d\'intrusion réseau (IDS) par apprentissage automatique, capable d\'identifier des attaques à partir de captures de trafic réel.',
    achievements:
      'Implémentation d\'un pipeline ML de bout en bout\nAnalyse et prétraitement de captures réseau\nÉvaluation comparative de modèles de classification\nDéveloppement d\'un IDS hybride combinant approches signature et comportementale',
  });

  console.log('✅ Experiences created');

  // --- 6. Education ---
  await db.insert(educations).values([
    {
      portfolioId,
      institution: 'École Nationale Supérieure des Mines de Rabat (ENSMR)',
      degree: 'Élève Ingénieur',
      field: 'Systèmes d\'Information et de Production',
      startDate: '2025-09-01',
      endDate: '2028-06-30',
      isPublished: true,
      sortOrder: 0,
    },
    {
      portfolioId,
      institution: 'Lycée Mohamed V, Beni Mellal',
      degree: 'CPGE — Mathématiques-Physique (MP)',
      field: null,
      startDate: '2023-09-01',
      endDate: '2025-06-30',
      isPublished: true,
      sortOrder: 1,
    },
    {
      portfolioId,
      institution: 'Beni Mellal',
      degree: 'Baccalauréat — Sciences Mathématiques',
      field: null,
      startDate: '2022-09-01',
      endDate: '2023-06-30',
      isPublished: true,
      sortOrder: 2,
    },
  ]);

  console.log('✅ Education created (3 entries)');

  // --- 7. Certifications ---
  await db.insert(certifications).values({
    portfolioId,
    name: 'Pre Security Certificate',
    issuer: 'TryHackMe',
    issueDate: '2026-06-01',
    expiryDate: '2029-06-01',
    credentialUrl: null,
    isPublished: true,
    sortOrder: 0,
  });

  console.log('✅ Certifications created');

  // --- 8. Projects (CV-based, non-GitHub) ---
  const projectsData = [
    {
      slug: 'library-management-web-app',
      title: 'Library Management Web Application',
      description:
        'Conception d\'un système de gestion de flux (stocks / emprunts) avec une logique CRUD complète. Modélisation et optimisation d\'une base de données relationnelle sous SQL.',
      technologies: ['SQL'],
      isPublished: true,
      isFeatured: false,
      sortOrder: 0,
    },
    {
      slug: 'tipe-detection-radar-plaques',
      title: 'TIPE — Détection Radar & Reconnaissance de Plaques d\'Immatriculation',
      description:
        'Développement d\'un algorithme de détection en temps réel (modèle YOLO) en Python. Analyse physique et traitement d\'images pour automatiser la détection de plaques.',
      technologies: ['Python', 'YOLO', 'Computer Vision'],
      isPublished: true,
      isFeatured: true,
      sortOrder: 1,
    },
    {
      slug: 'stage-idshybride-ml',
      title: 'IDS Hybride par Machine Learning',
      description:
        'Système de détection d\'intrusion réseau combinant approches par signature et comportementale, entraîné sur des captures de trafic réel. Projet lié au stage UM6P.',
      technologies: ['Python', 'Jupyter Notebook', 'Machine Learning', 'Cybersécurité'],
      isPublished: true,
      isFeatured: true,
      demoUrl: null,
      sortOrder: 2,
    },
    {
      slug: 'medisync',
      title: 'MediSync — Gestion de Clinique Médicale',
      description:
        'Système complet de gestion de clinique : rendez-vous, dossiers patients, prescriptions et facturation. Architecture full-stack avec API REST.',
      technologies: ['Angular', 'Node.js', 'MongoDB', 'TypeScript'],
      isPublished: true,
      isFeatured: true,
      sortOrder: 3,
    },
    {
      slug: 'fifa-tournament-app',
      title: 'FIFA Tournament App',
      description:
        'Application web pour organiser des tournois FIFA : ajout des joueurs, génération automatique du bracket, saisie des scores et détermination du vainqueur.',
      technologies: ['PHP', 'Blade', 'Laravel'],
      isPublished: true,
      isFeatured: false,
      sortOrder: 4,
    },
  ];

  for (const proj of projectsData) {
    const [inserted] = await db
      .insert(projects)
      .values({
        portfolioId,
        slug: proj.slug,
        technologies: proj.technologies,
        isPublished: proj.isPublished,
        isFeatured: proj.isFeatured,
        demoUrl: proj.demoUrl ?? null,
        sortOrder: proj.sortOrder,
      })
      .returning({ id: projects.id });

    await db.insert(projectTranslations).values({
      projectId: inserted.id,
      locale: 'fr',
      title: proj.title,
      description: proj.description,
    });
  }

  console.log('✅ Projects created (5 entries)');

  // --- Done ---
  console.log('\n🎉 Seed complete! Your portfolio is ready.');
  console.log('   Open http://localhost:3000 to see it live.\n');

  await client.end();
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
