import type { SessionSummary } from './Session';

export function SessionEnd({ summary, onHome }: { summary: SessionSummary; onHome: () => void }) {
  const accuracy =
    summary.answered > 0 ? Math.round((summary.correct / summary.answered) * 100) : 0;
  const minutes = Math.floor(summary.seconds / 60);
  const seconds = summary.seconds % 60;

  return (
    <div className="screen">
      <header className="home-header">
        <span className="jp logo">おつかれさま</span>
      </header>
      <p className="end-lead">Bloc « {summary.title} » terminé.</p>

      <dl className="home-stats">
        <div>
          <dt>Cartes</dt>
          <dd>{summary.answered}</dd>
        </div>
        <div>
          <dt>Justesse</dt>
          <dd>{accuracy}%</dd>
        </div>
        <div>
          <dt>Nouvelles</dt>
          <dd>{summary.newSeen}</dd>
        </div>
        <div>
          <dt>Durée</dt>
          <dd>
            {minutes}:{String(seconds).padStart(2, '0')}
          </dd>
        </div>
      </dl>

      {summary.leeches.length > 0 && (
        <p className="home-leeches">
          Suspendues pendant le bloc (trop d’oublis) :{' '}
          <span className="jp" lang="ja">
            {summary.leeches.join('・')}
          </span>
        </p>
      )}

      <div className="spacer" />

      <footer className="bottom-bar">
        <button className="btn btn-primary btn-big" onClick={onHome}>
          Retour au parcours
        </button>
      </footer>
    </div>
  );
}
