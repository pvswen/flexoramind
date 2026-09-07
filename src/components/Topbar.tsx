import { Menu, Search, ArrowLeft, User } from 'lucide-react';
import { useState } from 'react';
import { SearchBar } from './SearchBar';
import { Dialog } from './ui';

export function Topbar({ title, toggleSidebar, isSidebarCollapsed, setActiveTab, activeTab, onGoBack }: {
  title: string; toggleSidebar: () => void; isSidebarCollapsed: boolean; setActiveTab: (tab: string) => void; activeTab: string; onGoBack: () => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  return <header className="ui-topbar" data-collapsed={isSidebarCollapsed}>
    <button type="button" className="ui-topbar-menu" aria-label={isSidebarCollapsed ? 'Mostrar navegação' : 'Recolher navegação'} aria-expanded={!isSidebarCollapsed} onClick={toggleSidebar}><Menu size={20} /></button>
    {activeTab !== 'dashboard' && <button type="button" className="ui-topbar-icon" aria-label="Voltar" onClick={onGoBack}><ArrowLeft size={20} /></button>}
    <span className="ui-topbar-title">{title}</span>
    <a href="#/emergencia" className="ui-emergency-link" aria-label="Preciso de ajuda agora">Apoio agora</a>
    <button type="button" className="ui-topbar-icon" aria-label="Pesquisar" aria-haspopup="dialog" aria-expanded={searchOpen} onClick={() => setSearchOpen(true)}><Search size={20} /></button>
    <button type="button" className="ui-topbar-icon" aria-label="Ir para o perfil" onClick={() => setActiveTab('perfil')}><User size={20} /></button>
    {searchOpen && <Dialog title="Pesquisar na aplicação" onClose={() => setSearchOpen(false)}><SearchBar setActiveTab={id => { setSearchOpen(false); setActiveTab(id); }} isOpen hideCloseButton variant="overlay" /></Dialog>}
  </header>;
}
