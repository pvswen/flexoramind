import React, { useEffect, useRef, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useBilling } from '../billing/BillingContext';
import { THEMES } from '../data/themes';
import { createTokens, isEssentialTheme, resolveAppearance, tokenStyles } from '../theme/appearance';
import { appearancePatch, type AppearanceDraft } from '../theme/preferences';
import { useSystemDark } from '../components/ThemeController';
import { PageHero } from '../components/PageHero';
import { Alert, Button, Dialog, EmptyState, Surface } from '../components/ui';
import CriadorTemas from '../components/CriadorTemas';
import type { CustomTheme } from '../context/appState';
import { retireThemeBackground, cleanupRetiredThemeBackgrounds } from '../services/themeBackgroundCleanup';

export default function Customizacao() {
  const { user } = useAppContext();
  return <AppearanceSettings key={user?.uid || 'public'} />;
}
function AppearanceSettings() {
  const { state, user, persistPublicState, syncStatus } = useAppContext();
  const { entitlements, loading, openUpgrade } = useBilling();
  const systemDark = useSystemDark();
  const [draft, setDraft] = useState<AppearanceDraft>({});
  const [editor, setEditor] = useState<CustomTheme | 'new' | null>(null);
  const [deleting, setDeleting] = useState<CustomTheme | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const confirmedKey = JSON.stringify([state.settings.theme, state.customization, state.settings.allAnimations]);
  const baseRef = useRef(confirmedKey);
  const dirty = Object.keys(draft).length > 0;
  const conflict = dirty && baseRef.current !== confirmedKey;
  useEffect(() => { if (!dirty) baseRef.current = confirmedKey; }, [dirty, confirmedKey]);
  const patch = appearancePatch(draft);
  const settings = { ...state.settings, ...patch.settings };
  const customization = { ...state.customization, ...patch.customization };
  // Preview is permitted for paid palettes, but application is always gated.
  const preview = resolveAppearance(settings, customization, systemDark, true);
  const actual = resolveAppearance(state.settings, state.customization || {}, systemDark, entitlements.premiumThemes);
  const selectedId = customization.themeId || 'default';
  const mode = settings.theme;
  const themes = Object.values(THEMES);
  const selectedCustom = customization.customThemes?.find(t => t.id === selectedId);
  const selectedName = selectedCustom?.name || themes.find(t => t.id === selectedId)?.name || 'Padrão';
  const set = (change: AppearanceDraft) => { if (!dirty) baseRef.current = confirmedKey; setDraft(prev => ({ ...prev, ...change })); setMessage(''); setError(''); };
  const cancel = () => { setDraft({}); baseRef.current = confirmedKey; setMessage('Prévia descartada. Sua aparência salva foi mantida.'); setError(''); };
  const apply = async () => {
    if (busy || loading) return;
    if (!isEssentialTheme(selectedId) && !entitlements.premiumThemes) { openUpgrade('premium_themes', 'customizacao'); return; }
    setBusy(true); setError('');
    try { await persistPublicState(patch); setDraft({}); setMessage('Preferência aplicada neste dispositivo. Acompanhe o estado de sincronização.'); }
    catch (error) { setError(error instanceof Error ? error.message : 'Não foi possível aplicar. Sua prévia foi mantida.'); }
    finally { setBusy(false); }
  };
  const removeTheme = async () => {
    if (!deleting || busy) return;
    setBusy(true); setError('');
    try {
      if (user && !retireThemeBackground(user.uid, deleting)) throw new Error('Não foi possível preparar a limpeza do fundo. Tente novamente.');
      await persistPublicState({ customization: { customThemes: state.customization?.customThemes?.filter(t => t.id !== deleting.id) || [], ...(state.customization?.themeId === deleting.id ? { themeId: 'default' } : {}) } });
      if (draft.themeId === deleting.id) setDraft({});
      setDeleting(null);
      if (user) void cleanupRetiredThemeBackgrounds(user.uid);
      setMessage('Tema removido da coleção. O fundo será excluído após a confirmação da sincronização.');
    } catch { setError('Não foi possível remover o tema. Tente novamente.'); }
    finally { setBusy(false); }
  };
  const renderPalette = (theme: (typeof themes)[number]) => {
    const colors = createTokens(theme[preview.mode], preview.mode);
    const paid = !isEssentialTheme(theme.id);
    return <button type="button" className="ui-palette" key={theme.id} aria-pressed={selectedId === theme.id} aria-label={`Prévia do tema ${theme.name}`} onClick={() => set({ themeId: theme.id })}>
      <span className="ui-swatches" aria-hidden="true">{[colors.primary, colors.secondary, colors.background].map((color, i) => <span key={i} style={{ background: color }} />)}</span>
      <strong>{theme.name}</strong><span className="ui-section-meta">{selectedId === theme.id ? 'Selecionado para prévia' : paid ? 'Incluído no PRO' : 'Gratuito'}</span>
    </button>;
  };
  return <div className="app-page-stack" data-testid="appearance-page">
    <PageHero eyebrow="Preferências" title="Aparência" description="Escolha as cores que combinam com você. A organização e a leitura continuam as mesmas." />
    {message && <Alert>{message}</Alert>}{error && <Alert tone="error">{error}</Alert>}
    {actual.fallback && !loading && <Alert>Sua seleção anterior está preservada. Usamos o Padrão enquanto ela estiver indisponível ou incompatível.</Alert>}
    {conflict && <Alert>A preferência salva mudou enquanto você explorava. Aplicar altera apenas suas escolhas; cancelar mantém a versão mais recente.</Alert>}
    <Surface><h2>Modo de exibição</h2><p>Acompanhe o sistema ou escolha um modo fixo.</p>
      <div className="ui-segment" aria-label="Modo de exibição">{([['system', 'Sistema'], ['light', 'Claro'], ['dark', 'Escuro']] as const).map(([value, label]) => <Button variant="secondary" key={value} aria-pressed={mode === value} onClick={() => set({ mode: value })}>{label}</Button>)}</div>
      {!draft.mode && state.customization?.themeModes?.[selectedId] && <p className="ui-section-meta">Este tema usa uma preferência antiga por paleta. Escolher um modo acima passa a usá-lo em todas as paletas.</p>}
    </Surface>
    <Surface><h2>Paletas essenciais</h2><p>Seis combinações para o dia a dia, disponíveis em claro e escuro.</p><div className="ui-palette-grid">{themes.filter(t => isEssentialTheme(t.id)).map(renderPalette)}</div>
      <details className="mt-6"><summary className="ui-button ui-button--secondary">Mais paletas · PRO</summary><div className="ui-palette-grid">{themes.filter(t => !isEssentialTheme(t.id)).map(renderPalette)}</div></details>
    </Surface>
    <section className="ui-preview" aria-label="Prévia de aparência" style={tokenStyles(preview.tokens) as React.CSSProperties}>
      <p className="ui-eyebrow">Prévia · {selectedName} · {preview.mode === 'dark' ? 'Escuro' : 'Claro'}</p>
      <h3>Um momento para cuidar de você</h3><p>Registre sua rotina e acompanhe o que importa, no seu ritmo.</p>
      <div className="ui-surface"><p>Seu resumo de hoje</p><h3>Uma atividade de cada vez</h3><span className="ui-button ui-button--primary" aria-hidden="true">Exemplo de ação</span></div>
    </section>
    <Surface><h2>Conforto visual</h2>
      <label className="ui-setting-row"><span>Permitir animações <small className="block ui-section-meta">A preferência de movimento reduzido do sistema é respeitada.</small></span><input type="checkbox" checked={settings.allAnimations} onChange={e => set({ allAnimations: e.target.checked })} /></label>
      <label className="ui-setting-row"><span>Fundo do tema <small className="block ui-section-meta">Opcional, quando houver uma imagem disponível.</small></span><input type="checkbox" checked={!!customization.showThemeBackground} onChange={e => set({ showThemeBackground: e.target.checked })} /></label>
    </Surface>
    <div className="ui-actions"><Button onClick={apply} busy={busy} disabled={!dirty || loading}>Aplicar aparência</Button><Button variant="secondary" disabled={!dirty || busy} onClick={cancel}>Cancelar prévia</Button><span className="ui-section-meta">{syncStatus === 'saved' ? 'Sem alterações de sincronização pendentes' : 'Consulte o aviso de sincronização do aplicativo'}</span></div>
    <Surface><div className="ui-page-heading"><div><h2>Meus temas</h2><p>Paletas personalizadas e fundo opcional.</p></div><Button variant="secondary" onClick={() => {
      if ((state.customization?.customThemes?.length || 0) >= entitlements.maxCustomThemes) openUpgrade('custom_themes', 'customizacao'); else setEditor('new');
    }}>Criar tema</Button></div>
      {!state.customization?.customThemes?.length ? <EmptyState title="Você ainda não criou um tema">Comece com uma paleta e ajuste as cores na prévia. Aplicar temas personalizados requer PRO.</EmptyState> : <div className="ui-form-stack mt-4">{state.customization?.customThemes.map(theme => <div className="ui-setting-row" key={theme.id}><strong>{theme.name}</strong><div className="ui-actions"><Button variant="secondary" onClick={() => set({ themeId: theme.id })}>Prévia</Button><Button variant="secondary" onClick={() => setEditor(theme)}>Editar</Button><Button variant="secondary" onClick={() => setDeleting(theme)}>Excluir</Button></div></div>)}</div>}
    </Surface>
    {editor && <CriadorTemas editingTheme={editor === 'new' ? null : editor} onClose={() => setEditor(null)} />}
    {deleting && <Dialog title="Excluir tema?" busy={busy} onClose={() => setDeleting(null)}><p className="mb-6">Remover “{deleting.name}” da sua coleção? Se estiver ativo, o Padrão será usado.</p><div className="ui-actions"><Button variant="danger" busy={busy} onClick={removeTheme}>Excluir tema</Button><Button variant="secondary" disabled={busy} onClick={() => setDeleting(null)}>Manter tema</Button></div></Dialog>}
  </div>;
}

