import { useEffect, useState } from 'react';
import type { AppData } from '../App';
import { db } from '../data/db';
import { ensurePersistence } from '../lib/storage';

export function SettingsScreen({
  data,
  onBack,
  onChanged,
}: {
  data: AppData;
  onBack: () => void;
  onChanged: () => Promise<void>;
}) {
  const [persisted, setPersisted] = useState(data.persisted);

  // `controller` est null lors de la toute première visite (le SW ne réclame
  // pas la page) : on interroge aussi l'enregistrement actif.
  const [offlineReady, setOfflineReady] = useState(!!navigator.serviceWorker?.controller);
  useEffect(() => {
    void navigator.serviceWorker
      ?.getRegistration()
      .then((r) => {
        if (r?.active) setOfflineReady(true);
      })
      .catch(() => {});
  }, []);

  async function resetProgress() {
    if (!window.confirm('Effacer toute la progression (journal des révisions) ?')) return;
    if (!window.confirm('Vraiment sûr ? Cette action est définitive.')) return;
    await db.events.clear();
    await db.daySessions.clear();
    await onChanged();
  }

  return (
    <div className="screen">
      <header className="screen-header">
        <button className="icon-btn" onClick={onBack} aria-label="Retour">
          ←
        </button>
        <h1>Réglages</h1>
      </header>

      <div className="settings-list">
        <div className="setting-info">
          <span>Application hors-ligne</span>
          <strong>{offlineReady ? 'prête ✓' : 'pas encore installée'}</strong>
        </div>

        <div className="setting-info">
          <span>Stockage persistant</span>
          <strong>{persisted ? 'accordé ✓' : 'non accordé'}</strong>
        </div>
        {!persisted && (
          <>
            <p className="setting-hint">
              Sans persistance, Chrome peut effacer les données en cas de manque d’espace.
              L’export régulier (étape 3) reste la vraie sauvegarde.
            </p>
            <button className="btn" onClick={() => void ensurePersistence().then(setPersisted)}>
              Redemander la persistance
            </button>
          </>
        )}

        <div className="setting-info">
          <span>Journal des révisions</span>
          <strong>
            {data.events.length} événement{data.events.length > 1 ? 's' : ''} ·{' '}
            {data.schedules.size} carte{data.schedules.size > 1 ? 's' : ''} vue
            {data.schedules.size > 1 ? 's' : ''}
          </strong>
        </div>

        <div className="setting-info">
          <span>Dernier export</span>
          <strong>
            {data.settings.lastExportAt
              ? new Date(data.settings.lastExportAt).toLocaleDateString('fr-FR')
              : 'jamais (export livré à l’étape 3)'}
          </strong>
        </div>

        <hr className="rule" />

        <button className="btn btn-danger" onClick={() => void resetProgress()}>
          Réinitialiser la progression
        </button>
      </div>
    </div>
  );
}
