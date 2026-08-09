import 'dotenv/config';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { eq } from 'drizzle-orm';
import * as schema from '../src/database/schema';

const { socialLinks, portfolios } = schema;

async function addLinkedInLink() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL not set');
  }

  const client = postgres(connectionString);
  const db = drizzle(client, { schema });

  console.log('🔗 Ajout du lien LinkedIn...\n');

  try {
    // Récupérer l'ID du portfolio
    const [portfolio] = await db
      .select({ id: portfolios.id })
      .from(portfolios)
      .limit(1);

    if (!portfolio) {
      throw new Error('Aucun portfolio trouvé');
    }

    // Vérifier si le lien LinkedIn existe déjà
    const existingLinkedIn = await db
      .select()
      .from(socialLinks)
      .where(eq(socialLinks.platform, 'linkedin'))
      .limit(1);

    if (existingLinkedIn.length > 0) {
      // Mettre à jour le lien existant
      await db
        .update(socialLinks)
        .set({
          url: 'https://www.linkedin.com/in/asaad-tahiri-72222428a/',
          updatedAt: new Date(),
        })
        .where(eq(socialLinks.platform, 'linkedin'));
      
      console.log('✅ Lien LinkedIn mis à jour');
    } else {
      // Ajouter un nouveau lien LinkedIn
      await db
        .insert(socialLinks)
        .values({
          portfolioId: portfolio.id,
          platform: 'linkedin',
          url: 'https://www.linkedin.com/in/asaad-tahiri-72222428a/',
          label: 'LinkedIn',
          sortOrder: 1, // Après GitHub
        });
      
      console.log('✅ Lien LinkedIn ajouté');
    }

    // Afficher tous les liens sociaux
    const allLinks = await db
      .select({
        platform: socialLinks.platform,
        url: socialLinks.url,
        label: socialLinks.label,
        sortOrder: socialLinks.sortOrder,
      })
      .from(socialLinks)
      .where(eq(socialLinks.portfolioId, portfolio.id))
      .orderBy(socialLinks.sortOrder);

    console.log('\n📋 Liens sociaux actuels:');
    allLinks.forEach(link => {
      console.log(`  ${link.label}: ${link.url}`);
    });

    console.log('\n🎉 Opération terminée avec succès !');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await client.end();
  }
}

if (require.main === module) {
  addLinkedInLink();
}