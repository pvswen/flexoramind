import React, { useState } from 'react';
import { Home, CheckSquare, Target, Trophy, Heart, Calendar, Activity, Brain, Book, Wind, Moon, AlertCircle, Dumbbell, Utensils, Share2, Palette, HelpCircle, User, Settings, LayoutGrid, LogOut } from 'lucide-react';
import { NAV_ITEMS, NAV_GROUPS } from '../data/core/nav-items';
import { useAppContext } from '../context/AppContext';
import { Dialog, Button } from './ui';
import Logo from '../assets/logo.svg?url';

const icons: Record<string, React.ElementType> = { Home, CheckSquare, Target, Trophy, Heart, Calendar, Activity, Brain, Book, Wind, Moon, AlertCircle, Dumbbell, Utensils, Share2, Palette, HelpCircle, User, Settings };
export const DESKTOP_GROUPS = NAV_GROUPS.map(group => ({ title: group.title, color: 'gd', items: group.ids.flatMap(id => {
  const item = NAV_ITEMS.find(entry => entry.id === id);
  return item ? [{ ...item, icon: icons[item.icon] || Home }] : [];
}) }));
export const getMenuItemById = (id: string) => DESKTOP_GROUPS.flatMap(group => group.items).find(item => item.id === id) || null;

export const Sidebar = React.memo(function Sidebar({ activeTab, setActiveTab, isCollapsed }: {
  activeTab: string; setActiveTab: (id: string) => void; isCollapsed: boolean; toggleSidebar: () => void;
}) {
  const { state, logout } = useAppContext();
  const [open, setOpen] = useState(false);
  const navigate = (id: string) => { setOpen(false); setActiveTab(id); };
  const groups = <>{DESKTOP_GROUPS.map(group => <section key={group.title} className="ui-nav-group"><h2>{group.title}</h2>{group.items.map(item => <button type="button" key={item.id} onClick={() => navigate(item.id)} aria-current={activeTab === item.id ? 'page' : undefined} className="ui-nav-item"><item.icon size={18} aria-hidden="true" /><span>{item.label}</span></button>)}</section>)}</>;
  return <>
    {!isCollapsed && <aside className="ui-sidebar"><button type="button" className="ui-brand" aria-label="FlexoraMind — Início" onClick={() => navigate('dashboard')}><img src={Logo} alt="" /><span>FlexoraMind</span></button>
      <nav aria-label="Navegação principal" className="ui-sidebar-nav">{groups}</nav>
      <div className="ui-sidebar-footer"><button type="button" className="ui-nav-item" onClick={() => navigate('perfil')}><User size={18} /><span className="truncate">{state.name || 'Sua conta'}</span></button><button type="button" className="ui-nav-item" onClick={logout}><LogOut size={18} />Sair</button></div>
    </aside>}
    <nav aria-label="Navegação mobile" className="ui-mobile-dock">{['dashboard', 'checklist', 'treinos', 'mental'].map(id => {
      const item = getMenuItemById(id)!;
      return <button type="button" key={id} aria-current={activeTab === id && !open ? 'page' : undefined} onClick={() => navigate(id)}><item.icon size={20} aria-hidden="true" /><span>{item.label}</span></button>;
    })}<button type="button" aria-expanded={open} aria-haspopup="dialog" aria-current={!['dashboard', 'checklist', 'treinos', 'mental'].includes(activeTab) ? 'page' : undefined} onClick={() => setOpen(true)}><LayoutGrid size={20} aria-hidden="true" /><span>Mais</span></button></nav>
    {open && <Dialog title="Todas as áreas" onClose={() => setOpen(false)}><nav aria-label="Todas as áreas">{groups}<Button variant="secondary" onClick={logout}>Sair da conta</Button></nav></Dialog>}
  </>;
});


