import 'dotenv/config';
import { getPortfolioSettings } from '../src/modules/portfolio/actions';

async function testSettings() {
  try {
    console.log('🔍 Test de récupération des paramètres...');
    const settings = await getPortfolioSettings();
    console.log('✅ Paramètres récupérés:', settings);
  } catch (error) {
    console.error('❌ Erreur:', error);
  }
}

testSettings();