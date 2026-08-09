import 'dotenv/config';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { eq } from 'drizzle-orm';
import * as schema from '../src/database/schema';

const { skills } = schema;

// Mappage des compétences avec leurs niveaux appropriés
const skillLevels: Record<string, string> = {
  // Développement & Méthodes
  'Java': 'Avancé',
  'Python': 'Avancé',
  'C': 'Intermédiaire', 
  'POO': 'Avancé',
  'UML': 'Intermédiaire',

  // Web & Infrastructure
  'HTML5': 'Avancé',
  'CSS3': 'Avancé',
  'JavaScript': 'Avancé',
  'TypeScript': 'Intermédiaire',
  'PHP': 'Intermédiaire',
  'Angular': 'Intermédiaire',
  'Node.js': 'Intermédiaire',
  'MongoDB': 'Intermédiaire',

  // Cybersécurité & Réseaux
  'Modèles OSI et TCP/IP': 'Avancé',
  'Adressage IP': 'Avancé',
  'Principes de sécurité réseau': 'Intermédiaire',
  'Bases de cryptographie': 'Intermédiaire',
  'Sécurité UNIX/Linux': 'Intermédiaire',
  'Pare-feu et contrôle d\'accès': 'Intermédiaire',

  // Machine Learning
  'Apprentissage supervisé et non supervisé': 'Intermédiaire',
  'Régression et classification': 'Intermédiaire',
  'Réseaux de neurones': 'Intermédiaire',
  'Détection d\'objets (YOLO)': 'Débutant',
  'Traitement d\'images': 'Intermédiaire',

  // Data & Gestion
  'SQL': 'Avancé',
  'Recherche opérationnelle': 'Intermédiaire',

  // Outils
  'Git': 'Avancé',
  'Linux': 'Avancé',
  'GitHub': 'Avancé',
};

async function fixSkillLevels() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL not set');
  }

  const client = postgres(connectionString);
  const db = drizzle(client, { schema });

  console.log('🔧 Mise à jour des niveaux de compétences...\n');

  try {
    // Récupérer toutes les compétences existantes
    const allSkills = await db.select().from(skills);
    
    console.log(`Trouvé ${allSkills.length} compétences à traiter`);

    let updated = 0;

    // Mettre à jour les niveaux
    for (const skill of allSkills) {
      const level = skillLevels[skill.name];
      
      if (level) {
        await db
          .update(skills)
          .set({ level })
          .where(eq(skills.id, skill.id));
        
        console.log(`✅ ${skill.name}: ${level}`);
        updated++;
      } else {
        console.log(`⚠️  ${skill.name}: Niveau non défini (gardé vide)`);
      }
    }

    console.log(`\n🎉 Mise à jour terminée ! ${updated}/${allSkills.length} compétences mises à jour`);

  } catch (error) {
    console.error('❌ Erreur lors de la mise à jour:', error);
  } finally {
    await client.end();
  }
}

if (require.main === module) {
  fixSkillLevels();
}