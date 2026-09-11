import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useBilling } from '../billing/BillingContext';
import { THEMES } from '../data/themes';
import { canUseCustomTheme, createTokens, isFeaturedTheme, isEssentialTheme, resolveAppearance } from '../theme/appearance';
import { appearancePatch, type AppearanceDraft } from '../theme/preferences';
import { useSystemDark } from '../components/ThemeController';
import { PageHero } from '../components/PageHero';
import { Alert, Button, Dialog, EmptyState, Surface } from '../components/ui';
const CriadorTemas = lazy(() => import('../components/CriadorTemas'));
import { ThemePreview } from '../components/ThemePreview';
import { Check, LockKeyhole, Palette, Plus } from 'lucide-react';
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
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [draft, setDraft] = useState<AppearanceDraft>({});
  const [editor, setEditor] = useState<CustomTheme | 'new' | null>(null);
  const [deleting, setDeleting] = useState<CustomTheme | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const confirmedKey = JSON.stringify([state.settings.theme, state.customization?.themeId, state.customization?.themeModes, state.customization?.glassBlur, state.customization?.showThemeBackground, state.settings.allAnimations, state.settings.animationProfile]);
  const baseRef = useRef(confirmedKey);
  const previewRef = useRef<HTMLElement>(null);
  const showPreview = () => {
    previewRef.current?.scrollIntoView({ block: 'start', behavior: document.documentElement.classList.contains('no-animations') ? 'auto' : 'smooth' });
    previewRef.current?.focus({ preventScroll: true });
  };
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
  const mode = customization.themeModes?.[selectedId] || settings.theme;
  const themes = Object.values(THEMES);
  const selectedCustom = customization.customThemes?.find(t => t.id === selectedId);
  const selectedName = selectedCustom?.name || themes.find(t => t.id === selectedId)?.name || 'Padrão';
  const selectedAllowed = isEssentialTheme(selectedId) || entitlements.premiumThemes || canUseCustomTheme(selectedId, customization.customThemes, false);
  const imageRequiresPro = !!selectedCustom?.bgImageUrl && !entitlements.premiumThemes;
  const motionEnabled = settings.allAnimations !== false && settings.animationProfile !== 'off';
  const savedName = state.customization?.customThemes?.find(t => t.id === actual.id)?.name || themes.find(t => t.id === actual.id)?.name || 'Padrão';
  const set = (change: AppearanceDraft) => { if (!dirty) baseRef.current = confirmedKey; setDraft(prev => ({ ...prev, ...change })); setMessage(''); setError(''); };
  const cancel = () => { setDraft({}); baseRef.current = confirmedKey; setMessage('Prévia descartada. Sua aparência salva foi mantida.'); setError(''); };
  const apply = async () => {
    if (busy || loading) return;
    if (!selectedAllowed) { openUpgrade('premium_themes', 'customizacao'); return; }
    setBusy(true); setError('');
    try { await persistPublicState(patch); setDraft({}); setMessage(`Aparência ${selectedName} aplicada. Suas preferências são sincronizadas quando houver conexão.`); }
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
      setMessage('Tema excluído.');
    } catch { setError('Não foi possível remover o tema. Tente novamente.'); }
    finally { setBusy(false); }
  };
  const renderPalette = (theme: (typeof themes)[number]) => {
    const colors = createTokens(theme[preview.mode], preview.mode);
    const paid = !isEssentialTheme(theme.id);
    return <button type="button" className="ui-palette" key={theme.id} aria-pressed={selectedId === theme.id} aria-label={`Prévia do tema ${theme.name}`} onClick={() => set({ themeId: theme.id })}>
      <span className="ui-palette-art" style={{ background: colors.background }} aria-hidden="true"><span style={{ background: colors.surface, borderColor: colors.borderSubtle }}><i style={{ background: colors.primary }} /><i style={{ background: colors.secondary }} /><i style={{ background: colors.borderSubtle }} /></span></span>
      <span className="ui-palette-label"><strong>{theme.name}</strong>{selectedId === theme.id ? <Check size={16} aria-hidden="true" /> : paid && !entitlements.premiumThemes ? <LockKeyhole size={14} aria-hidden="true" /> : null}</span><span className="ui-section-meta">{selectedId === theme.id ? actual.id === theme.id && !dirty ? 'Em uso' : 'Na prévia' : paid ? 'Coleção PRO' : 'Incluído no seu plano'}</span>
    </button>;
  };
  return <div className="app-page-stack" data-testid="appearance-page">
    <PageHero eyebrow="Seu espaço" title="Aparência" description="Cores, luz e movimento do seu jeito. Experimente uma combinação e aplique quando estiver pronta." />
    {message && <Alert>{message}</Alert>}{error && <Alert tone="error">{error}</Alert>}
    {actual.fallback && !loading && <Alert>Sua seleção anterior está preservada. Usamos o Padrão enquanto ela estiver indisponível ou incompatível.</Alert>}
    {conflict && <Alert>A preferência salva mudou enquanto você explorava. Aplicar altera apenas suas escolhas; cancelar mantém a versão mais recente.</Alert>}
    <div className="ui-appearance-layout"><div className="ui-appearance-controls">
    <Surface><h2>Modo de exibição</h2><p>Acompanhe o sistema ou escolha um modo fixo.</p>
      <div className="ui-segment" aria-label="Modo de exibição">{([['system', 'Sistema'], ['light', 'Claro'], ['dark', 'Escuro']] as const).map(([value, label]) => <Button variant="secondary" key={value} aria-pressed={mode === value} onClick={() => set({ mode: value })}>{label}</Button>)}</div>
      {!draft.mode && state.customization?.themeModes?.[selectedId] && <p className="ui-section-meta">Este tema tem um modo próprio. Escolha uma opção acima para usar o mesmo modo em todos os temas.</p>}
    </Surface>
    <Surface><h2>Paletas essenciais</h2><p>Três combinações para o dia a dia, disponíveis em claro e escuro.</p><div className="ui-palette-grid">{themes.filter(t => isFeaturedTheme(t.id)).map(renderPalette)}</div>{!isFeaturedTheme(actual.id) && <p className="mt-4 ui-section-meta">Em uso: {savedName}. Seu tema avançado continua aplicado. <Button variant="secondary" onClick={() => setAdvancedOpen(true)}>Ver tema avançado</Button></p>}
    </Surface>
    <Surface><h2>Conforto visual</h2>
      <div className="ui-setting-row ui-setting-row--stack"><div><strong>Transparência da navegação</strong><p className="ui-section-meta">O conteúdo permanece sólido. Escolha a transparência das barras de navegação.</p></div><div className="ui-segment" aria-label="Acabamento das superfícies">{([['none', 'Sólido'], ['soft', 'Vidro suave'], ['strong', 'Vidro discreto']] as const).map(([value, label]) => <Button key={value} variant="secondary" aria-pressed={(customization.glassBlur || 'soft') === value} onClick={() => set({ glassBlur: value })}>{label}</Button>)}</div></div>
      <label className="ui-setting-row"><span>Permitir animações <small className="block ui-section-meta">Movimentos sutis nas transições. Respeita o movimento reduzido do sistema.</small></span><input type="checkbox" checked={motionEnabled} onChange={e => set({ allAnimations: e.target.checked, animationProfile: e.target.checked ? 'auto' : 'off' })} /></label>
    </Surface>
    <details className="ui-advanced-personalization" open={advancedOpen} onToggle={event => setAdvancedOpen(event.currentTarget.open)}><summary className="ui-button ui-button--secondary">Personalização avançada</summary><div className="app-page-stack mt-4"><Surface><h2>Catálogo completo</h2><p>Suas paletas anteriores continuam disponíveis conforme seu plano.</p><div className="ui-palette-grid">{themes.filter(t => !isFeaturedTheme(t.id)).map(renderPalette)}</div>
      <label className="ui-setting-row"><span>Fundo do tema <small className="block ui-section-meta">{imageRequiresPro ? 'A imagem salva está preservada. O PRO permite usá-la como fundo.' : selectedCustom?.bgImageUrl ? 'Exibir a imagem salva neste tema.' : 'Se o tema não tiver imagem, o fundo continua com suas cores.'}</small></span><input type="checkbox" disabled={imageRequiresPro} checked={!!customization.showThemeBackground && !imageRequiresPro} onChange={e => set({ showThemeBackground: e.target.checked })} /></label>
    </Surface>
    <Surface><div className="ui-page-heading"><div><h2>Meus temas</h2><p>Paletas personalizadas e fundo opcional.</p></div><Button variant="secondary" onClick={() => {
      if ((state.customization?.customThemes?.length || 0) >= entitlements.maxCustomThemes) openUpgrade('custom_themes', 'customizacao'); else setEditor('new');
    }} disabled={loading || busy}><Plus size={16} aria-hidden="true" />Criar tema</Button></div>
      {!state.customization?.customThemes?.length ? <EmptyState title="Sua primeira paleta começa aqui">Crie e use um tema personalizado gratuitamente. O PRO inclui mais temas e upload de imagens de fundo.</EmptyState> : <div className="ui-form-stack mt-4">{state.customization?.customThemes.map(theme => <div className="ui-setting-row ui-custom-theme-row" key={theme.id}><div><strong className="ui-custom-theme-name"><Palette size={16} aria-hidden="true" />{theme.name}</strong><small className="ui-section-meta">{actual.id === theme.id ? 'Em uso' : canUseCustomTheme(theme.id, customization.customThemes, entitlements.premiumThemes) ? 'Pronto para usar' : 'Coleção PRO'}</small></div><div className="ui-actions"><Button variant="secondary" aria-label={`Prévia de ${theme.name}`} aria-pressed={selectedId === theme.id} onClick={() => set({ themeId: theme.id })}>Prévia</Button><Button variant="secondary" aria-label={`Editar ${theme.name}`} disabled={busy} onClick={() => setEditor(theme)}>Editar</Button><Button variant="danger" aria-label={`Excluir ${theme.name}`} disabled={busy} onClick={() => setDeleting(theme)}>Excluir</Button></div></div>)}</div>}
    </Surface>
    </div></details>
    </div><aside ref={previewRef} tabIndex={-1} className="ui-appearance-preview"><ThemePreview tokens={preview.tokens} name={selectedName} mode={preview.mode} image={imageRequiresPro ? '' : preview.backgroundUrl} glassBlur={customization.glassBlur} imageOpacity={customization.bgOpacity} /><p className="ui-section-meta">{dirty ? 'Suas mudanças aparecem nesta prévia. Aplique para usá-las no aplicativo.' : `Em uso: ${savedName}. Explore outras combinações sem perder sua escolha.`}</p>{!selectedAllowed && <Alert>Você está experimentando um tema PRO. A assinatura é necessária para aplicá-lo.</Alert>}</aside></div>
    <div className="ui-appearance-savebar"><div><strong>{dirty ? 'Gostou dessa combinação?' : 'Sua aparência está salva'}</strong><p className="ui-section-meta" role="status">{dirty ? `${selectedName} · ${preview.mode === 'dark' ? 'Escuro' : 'Claro'}` : syncStatus === 'saved' ? 'Tudo sincronizado' : 'Salvo neste dispositivo · sincronização pendente'}</p><button type="button" className="ui-preview-link" onClick={showPreview}>Ver prévia</button></div><div className="ui-actions"><Button variant="secondary" disabled={!dirty || busy} onClick={cancel}>Cancelar prévia</Button><Button onClick={apply} busy={busy} disabled={!dirty || loading}>{selectedAllowed ? 'Aplicar aparência' : 'Conhecer o PRO'}</Button></div></div>
    {editor && <Suspense fallback={<p role="status">Carregando editor…</p>}><CriadorTemas editingTheme={editor === 'new' ? null : editor} onClose={() => setEditor(null)} onSaved={theme => { setEditor(null); set({ themeId: theme.id }); setMessage(state.customization?.themeId === theme.id ? 'Tema salvo e atualizado na sua aparência.' : 'Tema salvo na coleção. Confira a prévia e clique em Aplicar aparência para usá-lo.'); }} /></Suspense>}
    {deleting && <Dialog title="Excluir tema?" busy={busy} onClose={() => setDeleting(null)}><p className="mb-6">Remover “{deleting.name}” da sua coleção? Se estiver ativo, o Padrão será usado.</p><div className="ui-actions"><Button variant="danger" busy={busy} onClick={removeTheme}>Excluir tema</Button><Button variant="secondary" disabled={busy} onClick={() => setDeleting(null)}>Manter tema</Button></div></Dialog>}
  </div>;
}

