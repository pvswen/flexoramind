import React from 'react';
import { Home, CheckSquare, BookOpen, TrendingUp, User } from 'lucide-react';
import { NAV_ITEMS, PRIMARY_NAV_IDS, navigationArea } from '../data/core/nav-items';
import { useAppContext } from '../context/AppContext';
import Logo from '../assets/logo.svg?url';

const icons = { dashboard: Home, checklist: CheckSquare, biblioteca: BookOpen, evolucao: TrendingUp };
export const getMenuItemById = (id: string) => {
  const item = NAV_ITEMS.find(entry => entry.id === id);
  return item ? { ...item, icon: icons[id as keyof typeof icons] || BookOpen } : null;
};
export const DESKTOP_GROUPS = [{ title: 'Seu bem-estar', color: 'gd', items: PRIMARY_NAV_IDS.map(id => getMenuItemById(id)!) }];
export const Sidebar = React.memo(function Sidebar({ activeTab, setActiveTab, isCollapsed }: {
  activeTab: string; setActiveTab: (id: string) => void; isCollapsed: boolean; toggleSidebar: () => void;
}) {
  const { state } = useAppContext();
  const area = navigationArea(activeTab);
  const items = PRIMARY_NAV_IDS.map(id => {
    const Icon = icons[id];
    return <button type="button" key={id} className="ui-nav-item" onClick={() => setActiveTab(id)} aria-current={area === id ? 'page' : undefined}><Icon size={20} aria-hidden="true" /><span>{NAV_ITEMS.find(item => item.id === id)!.label}</span></button>;
  });
  return <>
    {!isCollapsed && <aside className="ui-sidebar"><button type="button" className="ui-brand" aria-label="FlexoraMind — Hoje" onClick={() => setActiveTab('dashboard')}><img src={Logo} alt="" /><span>FlexoraMind</span></button><nav aria-label="Navegação principal" className="ui-sidebar-nav">{items}</nav><div className="ui-sidebar-footer"><button type="button" className="ui-nav-item" onClick={() => setActiveTab('perfil')}><User size={18} aria-hidden="true" /><span className="truncate">{state.name || 'Sua conta'}</span></button></div></aside>}
    <nav aria-label="Navegação mobile" className="ui-mobile-dock ui-primary-dock">{items}</nav>
  </>;
});
