'use client';

import { useState, useTransition } from 'react';
import { Button, Card, CardTitle } from '@/components/ui';
import { saveSettings } from '@/modules/portfolio/actions';
import type { PortfolioSettings } from '@/modules/portfolio/actions';

interface SettingsManagerProps {
  initialData: PortfolioSettings;
}

export default function SettingsManager({ initialData }: SettingsManagerProps) {
  const [settings, setSettings] = useState({
    defaultLocale: initialData.defaultLocale,
    isPublished: initialData.isPublished,
  });
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const updateSetting = (key: keyof typeof settings, value: string | boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    setMessage(null);

    const formData = new FormData();
    formData.set('data', JSON.stringify(settings));

    startTransition(async () => {
      const result = await saveSettings(formData);
      if (result.success) {
        setMessage({ type: 'success', text: 'Paramètres sauvegardés avec succès !' });
      } else {
        setMessage({ type: 'error', text: result.error });
      }
    });
  };

  return (
    <div className="space-y-6">
      {message && (
        <div
          className={`p-4 rounded-md ${
            message.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      <Card className="p-6">
        <CardTitle className="mb-4">Configuration générale</CardTitle>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Langue par défaut
            </label>
            <select
              value={settings.defaultLocale}
              onChange={(e) => updateSetting('defaultLocale', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
            <p className="mt-1 text-sm text-gray-500">
              Langue utilisée par défaut pour l'affichage du portfolio
            </p>
          </div>

          <div>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={settings.isPublished}
                onChange={(e) => updateSetting('isPublished', e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <span className="text-sm font-medium text-gray-700">
                  Portfolio publié
                </span>
                <p className="text-sm text-gray-500">
                  Décochez pour masquer le portfolio du public
                </p>
              </div>
            </label>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <CardTitle className="mb-4">Informations système</CardTitle>
        
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex justify-between">
            <span>ID Portfolio:</span>
            <code className="bg-gray-100 px-2 py-1 rounded text-xs">
              {initialData.id}
            </code>
          </div>
          <div className="flex justify-between">
            <span>Statut:</span>
            <span className={`px-2 py-1 rounded text-xs ${
              settings.isPublished 
                ? 'bg-green-100 text-green-800' 
                : 'bg-yellow-100 text-yellow-800'
            }`}>
              {settings.isPublished ? 'Publié' : 'Brouillon'}
            </span>
          </div>
        </div>
      </Card>

      <div className="pt-4">
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? 'Sauvegarde en cours...' : 'Sauvegarder les paramètres'}
        </Button>
      </div>
    </div>
  );
}