import { Metadata } from 'next';
import SettingsManager from './settings-form';
import { getPortfolioSettings } from '@/modules/portfolio/actions';

export const metadata: Metadata = {
  title: 'Paramètres — Administration',
};

export default async function ParametresPage() {
  const settings = await getPortfolioSettings();

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Paramètres</h1>
      <SettingsManager initialData={settings} />
    </div>
  );
}