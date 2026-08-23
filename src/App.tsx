import { useCallback, useEffect, useState } from 'react';
import { db } from './data/db';
import type { ReviewEvent, SettingsRecord } from './data/types';
import { replay, type CardSchedule } from './engine/scheduler';
import { loadSettings } from './lib/settings';
import { ensurePersistence } from './lib/storage';
import { Home } from './ui/Home';
import { KanaBrowser } from './ui/KanaBrowser';
import { Session, type SessionPlan, type SessionSummary } from './ui/Session';
import { SessionEnd } from './ui/SessionEnd';
import { SettingsScreen } from './ui/SettingsScreen';
import { UpdatePrompt } from './ui/UpdatePrompt';

export type Route =
  | { name: 'home' }
  | { name: 'session'; plan: SessionPlan }
  | { name: 'end'; summary: SessionSummary }
  | { name: 'kana' }
  | { name: 'settings' };

export interface AppData {
  settings: SettingsRecord;
  events: ReviewEvent[];
  schedules: Map<string, CardSchedule>;
  persisted: boolean;
}

export default function App() {
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const [data, setData] = useState<AppData | null>(null);

  const reload = useCallback(async () => {
    const settings = await loadSettings();
    const events = await db.events.toArray();
    const persisted = await ensurePersistence();
    setData({ settings, events, schedules: replay(events), persisted });
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  // Historique minimal : UNE entrée sentinelle quand on n'est pas à l'accueil,
  // remplacée (pas empilée) à chaque changement d'écran. Le bouton retour
  // Android ramène donc toujours à l'accueil — données rechargées — puis quitte
  // l'app. Les overlays (fiche kana) empilent leur propre entrée `overlay`,
  // consommée par un retour sans quitter l'écran courant.
  useEffect(() => {
    if (route.name === 'home') return;
    if (history.state?.kotoba) history.replaceState({ kotoba: 'route' }, '');
    else history.pushState({ kotoba: 'route' }, '');
  }, [route.name]);

  useEffect(() => {
    const onPop = () => {
      // Un pop qui laisse la sentinelle en place vient de fermer un overlay
      // géré par l'écran courant : rien à faire ici.
      if (history.state?.kotoba) return;
      void reload().then(() => setRoute({ name: 'home' }));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [reload]);

  const goHome = useCallback(() => {
    if (history.state?.kotoba) history.back();
    else void reload().then(() => setRoute({ name: 'home' }));
  }, [reload]);

  if (!data) {
    return (
      <div className="app app-loading" aria-busy="true">
        <span className="jp loading-mark">ことば</span>
      </div>
    );
  }

  return (
    <div className="app">
      {route.name === 'home' && (
        <Home
          data={data}
          onStart={(plan) => setRoute({ name: 'session', plan })}
          onKana={() => setRoute({ name: 'kana' })}
          onSettings={() => setRoute({ name: 'settings' })}
        />
      )}
      {route.name === 'session' && (
        <Session
          data={data}
          plan={route.plan}
          onEnd={async (summary) => {
            await reload();
            setRoute({ name: 'end', summary });
          }}
          onQuit={goHome}
        />
      )}
      {route.name === 'end' && <SessionEnd summary={route.summary} onHome={goHome} />}
      {route.name === 'kana' && <KanaBrowser data={data} onBack={goHome} />}
      {route.name === 'settings' && (
        <SettingsScreen data={data} onBack={goHome} onChanged={reload} />
      )}
      <UpdatePrompt />
    </div>
  );
}
