import React, { useEffect, useRef, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import type { CustomTheme } from '../context/appState';
import { useBilling } from '../billing/BillingContext';
import { THEMES } from '../data/themes';
import { createTokens, customColors, ESSENTIAL_THEME_IDS, safeBackgroundUrl, validThemeColors } from '../theme/appearance';
import { uploadThemeBackground } from '../services/themeStorage';
import { retireThemeBackground, cleanupRetiredThemeBackgrounds } from '../services/themeBackgroundCleanup';
import { Alert, Button, Dialog, TextField } from './ui';
import { ThemePreview } from './ThemePreview';
import { ImagePlus, Sun, Moon, Upload } from 'lucide-react';

function initialTheme(theme?: CustomTheme | null): CustomTheme {
  if (theme) return { ...theme };
  const { light, dark } = THEMES.default;
  return { id: `custom_${crypto.randomUUID()}`, name: '', createdAt: new Date().toISOString(), primaryLight: light.primary, secondaryLight: light.secondary, accentLight: light.accent, bgLight: light.bg, cardLight: '#ffffff', textLight: light.text, primaryDark: dark.primary, secondaryDark: dark.secondary, accentDark: dark.accent, bgDark: dark.bg, cardDark: '#131c2b', textDark: dark.text };
}
export default function CriadorTemas({ editingTheme, onClose, onSaved }: { editingTheme?: CustomTheme | null; onClose: () => void; onSaved?: (theme: CustomTheme) => void }) {
  const { user, state, persistPublicState } = useAppContext();
  const { entitlements, loading } = useBilling();
  const [form, setForm] = useState(() => initialTheme(editingTheme));
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const original = useRef(JSON.stringify(form));
  const latest = useRef({ state, persistPublicState });
  latest.current = { state, persistPublicState };
  const initialSaved = useRef(JSON.stringify(editingTheme));
  const fileInput = useRef<HTMLInputElement>(null);
  const discardRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const inFlight = useRef(false);
  const candidate = useRef<{ file: File; url: string; id: string } | null>(null);
  useEffect(() => {
    if (confirmDiscard) {
      discardRef.current?.scrollIntoView({ block: 'nearest' });
      discardRef.current?.focus({ preventScroll: true });
    }
  }, [confirmDiscard]);
  useEffect(() => {
    if (error) {
      errorRef.current?.scrollIntoView({ block: 'nearest' });
      errorRef.current?.focus({ preventScroll: true });
    }
  }, [error]);
  useEffect(() => {
    if (!file) { setPreviewUrl(''); return; }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const colors = customColors(form, mode);
  const tokens = createTokens(colors, mode);
  const dirty = JSON.stringify(form) !== original.current || !!file;
  const retireCandidate = () => {
    if (!user || !candidate.current) return true;
    const retired = retireThemeBackground(user.uid, { ...form, bgImageUrl: candidate.current.url, bgStorageId: candidate.current.id });
    if (retired) { candidate.current = null; void cleanupRetiredThemeBackgrounds(user.uid); }
    return retired;
  };
  const close = () => { if (inFlight.current) return; if (dirty) setConfirmDiscard(true); else onClose(); };
  const discard = () => { if (!retireCandidate()) { setError('Não foi possível cancelar o envio anterior. Tente novamente.'); return; } onClose(); };
  const preset = (id: typeof ESSENTIAL_THEME_IDS[number]) => {
    const { light, dark } = THEMES[id];
    setForm(prev => ({ ...prev,
      primaryLight: light.primary, secondaryLight: light.secondary, accentLight: light.accent, bgLight: light.bg, cardLight: createTokens(light, 'light').surface, textLight: light.text,
      primaryDark: dark.primary, secondaryDark: dark.secondary, accentDark: dark.accent, bgDark: dark.bg, cardDark: createTokens(dark, 'dark').surface, textDark: dark.text,
    }));
    setError('');
  };
  const assertCurrent = () => {
    const existing = latest.current.state.customization?.customThemes || [];
    if (editingTheme && JSON.stringify(existing.find(t => t.id === editingTheme.id)) !== initialSaved.current) throw new Error('Este tema mudou em outro dispositivo. Feche o editor e abra novamente para usar a versão atual.');
    if (!editingTheme && existing.length >= entitlements.maxCustomThemes) throw new Error('Você atingiu o limite de temas do seu plano.');
    return existing;
  };
  const save = async () => {
    if (inFlight.current || loading) return;
    setError('');
    if (!form.name.trim()) { setError('Informe um nome para o tema.'); return; }
    if (!validThemeColors(customColors(form, 'light')) || !validThemeColors(customColors(form, 'dark'))) { setError('Confira as cores dos dois modos. Use cores hexadecimais válidas.'); return; }
    if (!user) { setError('Entre na sua conta para salvar.'); return; }
    if (!editingTheme && (state.customization?.customThemes?.length || 0) >= entitlements.maxCustomThemes) { setError('Você atingiu o limite de temas do seu plano.'); return; }
    if (file && !entitlements.premiumThemes) { setError('O upload de fundos requer PRO.'); return; }
    if (file && !navigator.onLine) { setError('Conecte-se para enviar a imagem. Suas escolhas foram mantidas.'); return; }
    inFlight.current = true; setBusy(true);
    try {
      assertCurrent();
      let next = { ...form, name: form.name.trim() };
      if (file) {
        if (candidate.current?.file !== file) {
          const id = `image_${crypto.randomUUID()}`;
          const uploaded = await uploadThemeBackground(user.uid, id, file);
          candidate.current = { file, id, url: uploaded.url };
        }
        next = { ...next, bgImageUrl: candidate.current.url, bgStorageId: candidate.current.id };
      }
      if (editingTheme?.bgImageUrl && editingTheme.bgImageUrl !== next.bgImageUrl && !retireThemeBackground(user.uid, editingTheme)) throw new Error('Não foi possível preparar a substituição do fundo. Tente novamente.');
      const existing = assertCurrent();
      const updated = existing.some(t => t.id === next.id) ? existing.map(t => t.id === next.id ? next : t) : [...existing, next];
      await latest.current.persistPublicState({ customization: { customThemes: updated } });
      candidate.current = null;
      void cleanupRetiredThemeBackgrounds(user.uid);
      if (onSaved) onSaved(next); else onClose();
    } catch (error) {
      const messages: Record<string, string> = { INVALID_TYPE: 'Escolha uma imagem JPG, PNG ou WebP.', FILE_TOO_LARGE: 'A imagem deve ter até 3 MiB.', COMPRESSION_FAILED: 'Não conseguimos abrir essa imagem. Experimente outro arquivo.', UPLOAD_FAILED: 'Não foi possível enviar a imagem. Verifique sua conexão e tente novamente.' };
      setError(error instanceof Error ? messages[error.message] || error.message : 'Não foi possível salvar. Suas escolhas foram mantidas.');
    }
    finally { inFlight.current = false; setBusy(false); }
  };
  return <Dialog title={editingTheme ? 'Editar tema' : 'Criar tema'} onClose={close} busy={busy} className="ui-theme-editor">
    <p className="ui-section-meta mb-6">Comece com uma combinação pronta, personalize os dois modos e confira o resultado ao lado.{editingTheme && state.customization?.themeId === editingTheme.id ? ' Este tema está em uso: salvar atualiza sua aparência.' : ' Salvar adiciona o tema à coleção; você pode aplicá-lo em seguida.'}</p>
    {confirmDiscard && <div ref={discardRef} tabIndex={-1} className="ui-discard-confirm" role="alert"><strong>Descartar as alterações deste tema?</strong><p>Suas últimas mudanças ainda não foram salvas.</p><div className="ui-actions"><Button variant="secondary" onClick={() => setConfirmDiscard(false)}>Continuar editando</Button><Button variant="danger" onClick={discard}>Descartar alterações</Button></div></div>}
    <form onSubmit={e => { e.preventDefault(); void save(); }}><fieldset disabled={busy || confirmDiscard} className="ui-form-stack">
      {error && <div ref={errorRef} tabIndex={-1}><Alert tone="error">{error}</Alert></div>}
      <TextField label="Nome do tema" placeholder="Ex.: Brisa da manhã" required autoFocus value={form.name} maxLength={60} onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))} />
      <div className="ui-editor-layout"><div className="ui-form-stack">
      <label className="ui-field"><span>Começar com uma paleta</span><select className="ui-input" defaultValue="" onChange={e => { if (e.target.value) preset(e.target.value as typeof ESSENTIAL_THEME_IDS[number]); e.target.value = ''; }}><option value="" disabled>Escolher combinação de cores</option>{ESSENTIAL_THEME_IDS.map(id => <option key={id} value={id}>{THEMES[id].name}</option>)}</select><small className="ui-section-meta">Substitui as cores de claro e escuro. Seu nome e fundo são mantidos.</small></label>
      <div className="ui-segment" aria-label="Modo da paleta">{(['light', 'dark'] as const).map(value => <Button key={value} variant="secondary" aria-pressed={mode === value} onClick={() => setMode(value)}>{value === 'light' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}{value === 'light' ? 'Claro' : 'Escuro'}</Button>)}</div>
      <div className="ui-color-grid">{([['primary', 'Ação principal'], ['secondary', 'Cor secundária'], ['accent', 'Destaque'], ['bg', 'Fundo'], ['card', 'Superfície'], ['text', 'Texto']] as const).map(([prefix, label]) => {
        const key = `${prefix}${mode === 'light' ? 'Light' : 'Dark'}` as keyof CustomTheme;
        const value = String(form[key] || '');
        const picker = /^#[\da-f]{6}$/i.test(value) ? value : /^#[\da-f]{3}$/i.test(value) ? '#' + value.slice(1).split('').map(c => c + c).join('') : prefix === 'card' ? tokens.surface : '#ffffff';
        return <div className="ui-color-field" key={key}><input type="color" value={picker} aria-label={`Escolher ${label.toLowerCase()} no modo ${mode === 'light' ? 'claro' : 'escuro'}`} onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))} /><TextField label={label} value={value} spellCheck={false} autoComplete="off" onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value.trim() }))} /></div>;
      })}</div>
      <p className="ui-section-meta">A prévia ajusta o contraste de textos e botões para facilitar a leitura. Cores inválidas usam temporariamente a paleta padrão.</p>
      </div><div className="ui-editor-preview"><ThemePreview tokens={tokens} name={form.name} mode={mode} image={previewUrl || safeBackgroundUrl(form.bgImageUrl)} glassBlur={state.customization?.glassBlur} imageOpacity={state.customization?.bgOpacity} /></div></div>
      <div className="ui-upload-area"><div><ImagePlus size={22} aria-hidden="true" /><h3>Imagem de fundo</h3><p className="ui-section-meta">Opcional · PRO · JPG, PNG ou WebP de até 3 MiB</p></div><input ref={fileInput} className="ui-file-input" aria-label="Imagem de fundo" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy || !entitlements.premiumThemes} onChange={e => {
        const selected = e.target.files?.[0] || null;
        if (!selected) return;
        if (selected && (selected.size > 3 * 1024 * 1024 || !['image/jpeg','image/png','image/webp'].includes(selected.type))) { setError('Escolha JPG, PNG ou WebP de até 3 MiB.'); e.target.value = ''; return; }
        if (!retireCandidate()) { setError('Não foi possível substituir o envio anterior. Tente novamente.'); return; }
        setFile(selected); setError('');
        e.target.value = '';
      }} /><Button variant="secondary" disabled={!entitlements.premiumThemes || loading} onClick={() => fileInput.current?.click()}><Upload size={16} aria-hidden="true" />{previewUrl || form.bgImageUrl ? 'Substituir imagem' : 'Escolher imagem'}</Button>
      {(previewUrl || form.bgImageUrl) && <><span className="ui-section-meta">{file ? `${file.name} · ${(file.size / 1024 / 1024).toFixed(1)} MiB · envio ao salvar` : 'Imagem salva neste tema'}</span><Button variant="danger" onClick={() => { if (!retireCandidate()) { setError('Não foi possível remover o envio anterior. Tente novamente.'); return; } setFile(null); setForm(prev => ({ ...prev, bgImageUrl: '', bgStorageId: '' })); }}>Remover fundo</Button></>}
      {!entitlements.premiumThemes && <small className="ui-section-meta">Você pode criar sua paleta sem imagem. Fundos personalizados fazem parte do PRO.</small>}
      </div>
      <div className="ui-editor-footer"><span className="ui-section-meta">{busy ? file ? 'Enviando imagem e salvando tema…' : 'Salvando tema…' : 'Seu tema inclui os modos claro e escuro.'}</span><div className="ui-actions"><Button variant="secondary" onClick={close}>Cancelar</Button><Button type="submit" busy={busy} disabled={loading}>Salvar tema</Button></div></div>
    </fieldset></form>
  </Dialog>;
}
