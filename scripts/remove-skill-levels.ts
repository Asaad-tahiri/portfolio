import 'dotenv/config';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from '../src/database/schema';

const { skills } = schema;

async function removeSkillLevels() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL not set');
  }

  const client = postgres(connectionString);
  const db = drizzle(client, { schema });

  console.log('🧹 Suppression des niveaux de compétences...\n');

  try {
    // Mettre tous les niveaux à null
    const result = await db
      .update(skills)
      .set({ level: null })
      .returning({ id: skills.id, name: skills.name });

    console.log(`✅ ${result.length} compétences mises à jour`);
    
    result.forEach(skill => {
      console.log(`  - ${skill.name}: niveau supprimé`);
    });

    console.log(`\n🎉 Suppression terminée ! Tous les niveaux ont été supprimés`);

  } catch (error) {
    console.error('❌ Erreur lors de la suppression:', error);
  } finally {
    await client.end();
  }
}

if (require.main === module) {
  removeSkillLevels();
}