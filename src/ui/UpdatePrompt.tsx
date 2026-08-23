import { useRegisterSW } from 'virtual:pwa-register/react';

export function UpdatePrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!offlineReady && !needRefresh) return null;

  return (
    <div className="toast" role="status">
      {offlineReady ? (
        <>
          <span>Prête hors-ligne — tu peux installer l’app et couper le réseau.</span>
          <button className="link" onClick={() => setOfflineReady(false)}>
            OK
          </button>
        </>
      ) : (
        <>
          <span>Mise à jour disponible.</span>
          <button className="link" onClick={() => void updateServiceWorker(true)}>
            Recharger
          </button>
          <button className="link" onClick={() => setNeedRefresh(false)}>
            Plus tard
          </button>
        </>
      )}
    </div>
  );
}
