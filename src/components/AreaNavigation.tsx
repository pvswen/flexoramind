import { HELP_NAV_IDS, NAV_TITLES, ROUTINE_NAV_IDS } from '../data/core/nav-items';

export function AreaNavigation({ activeTab, navigate }: { activeTab: string; navigate: (id: string) => void }) {
  const routine = (ROUTINE_NAV_IDS as readonly string[]).includes(activeTab);
  const help = (HELP_NAV_IDS as readonly string[]).includes(activeTab);
  if (!routine && !help) return null;
  const ids = routine ? ROUTINE_NAV_IDS : HELP_NAV_IDS;
  return <nav className="ui-area-nav" aria-label={routine ? 'Vistas da minha rotina' : 'Ajuda e informações'}>{ids.map(id => <button type="button" key={id} className="ui-button ui-button--secondary" aria-current={activeTab === id ? 'page' : undefined} onClick={() => navigate(id)}>{id === 'checklist' ? 'Hoje' : NAV_TITLES[id]}</button>)}</nav>;
}
