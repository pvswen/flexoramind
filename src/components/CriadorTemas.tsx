import React, { useEffect, useRef, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import type { CustomTheme } from '../context/appState';
import { useBilling } from '../billing/BillingContext';
import { THEMES } from '../data/themes';
import { createTokens, customColors, tokenStyles, validThemeColors } from '../theme/appearance';
import { uploadThemeBackground } from '../services/themeStorage';
import { retireThemeBackground, cleanupRetiredThemeBackgrounds } from '../services/themeBackgroundCleanup';
import { Alert, Button, Dialog, TextField } from './ui';

function initialTheme(theme?: CustomTheme | null): CustomTheme {
  if (theme) return { ...theme };
  const { light, dark } = THEMES.default;
  return { id: `custom_${crypto.randomUUID()}`, name: '', createdAt: new Date().toISOString(), primaryLight: light.primary, secondaryLight: light.secondary, accentLight: light.accent, bgLight: light.bg, cardLight: '#ffffff', textLight: light.text, primaryDark: dark.primary, secondaryDark: dark.secondary, accentDark: dark.accent, bgDark: dark.bg, cardDark: '#131c2b', textDark: dark.text };
}
export default function CriadorTemas({ editingTheme, onClose }: { editingTheme?: CustomTheme | null; onClose: () => void }) {
  const { user, state, persistPublicState } = useAppContext();
  const { entitlements } = useBilling();
  const [form, setForm] = useState(() => initialTheme(editingTheme));
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);
  const candidate = useRef<{ file: File; url: string; id: string } | null>(null);
  useEffect(() => {
    if (!file) { setPreviewUrl(''); return; }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const colors = customColors(form, mode);
  const tokens = createTokens(colors, mode);
  const save = async () => {
    if (inFlight.current) return;
    setError('');
    if (!form.name.trim()) { setError('Informe um nome para o tema.'); return; }
    if (!validThemeColors(customColors(form, 'light')) || !validThemeColors(customColors(form, 'dark'))) { setError('Confira as cores dos dois modos. Use cores hexadecimais válidas.'); return; }
    if (!user) { setError('Entre na sua conta para salvar.'); return; }
    if (!editingTheme && (state.customization?.customThemes?.length || 0) >= entitlements.maxCustomThemes) { setError('Você atingiu o limite de temas do seu plano.'); return; }
    if (file && !entitlements.premiumThemes) { setError('O upload de fundos requer PRO.'); return; }
    if (file && !navigator.onLine) { setError('Conecte-se para enviar a imagem. Suas escolhas foram mantidas.'); return; }
    inFlight.current = true; setBusy(true);
    try {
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
      const existing = state.customization?.customThemes || [];
      const updated = existing.some(t => t.id === next.id) ? existing.map(t => t.id === next.id ? next : t) : [...existing, next];
      await persistPublicState({ customization: { customThemes: updated } });
      void cleanupRetiredThemeBackgrounds(user.uid);
      onClose();
    } catch (error) { setError(error instanceof Error ? error.message : 'Não foi possível salvar. Tente novamente.'); }
    finally { inFlight.current = false; setBusy(false); }
  };
  return <Dialog title={editingTheme ? 'Editar tema' : 'Criar tema'} onClose={onClose} busy={busy}>
    <div className="ui-form-stack">
      {error && <Alert tone="error">{error}</Alert>}
      <TextField label="Nome do tema" value={form.name} maxLength={60} onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))} />
      <div className="ui-segment" aria-label="Modo da paleta">{(['light', 'dark'] as const).map(value => <Button key={value} variant="secondary" aria-pressed={mode === value} onClick={() => setMode(value)}>{value === 'light' ? 'Claro' : 'Escuro'}</Button>)}</div>
      <div className="ui-palette-grid">{([['primary', 'Ação principal'], ['secondary', 'Cor secundária'], ['accent', 'Destaque'], ['bg', 'Fundo'], ['card', 'Superfície'], ['text', 'Texto']] as const).map(([prefix, label]) => {
        const key = `${prefix}${mode === 'light' ? 'Light' : 'Dark'}` as keyof CustomTheme;
        return <TextField key={key} label={label} value={String(form[key] || '')} onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))} />;
      })}</div>
      <div className="ui-preview" style={tokenStyles(tokens) as React.CSSProperties}><h3>Prévia de leitura</h3><p>As cores de texto e ação são ajustadas na exibição para manter o contraste. Sua paleta original é preservada.</p><span className="ui-button ui-button--primary">Exemplo de ação</span></div>
      <label className="ui-field"><span>Imagem de fundo · PRO</span><input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy || !entitlements.premiumThemes} onChange={e => {
        const selected = e.target.files?.[0] || null;
        if (selected && (selected.size > 3 * 1024 * 1024 || !['image/jpeg','image/png','image/webp'].includes(selected.type))) { setError('Escolha JPG, PNG ou WebP de até 3 MiB.'); e.target.value = ''; return; }
        setFile(selected); setError('');
      }} /><small>JPG, PNG ou WebP, até 3 MiB. O envio acontece ao salvar.</small></label>
      {(previewUrl || form.bgImageUrl) && <div><img src={previewUrl || form.bgImageUrl} alt="Prévia do fundo escolhido" className="max-h-40 rounded-xl object-cover" /><Button variant="secondary" onClick={() => { setFile(null); setForm(prev => ({ ...prev, bgImageUrl: '', bgStorageId: '' })); }}>Remover fundo</Button></div>}
      <div className="ui-actions"><Button busy={busy} onClick={save}>Salvar tema</Button><Button variant="secondary" disabled={busy} onClick={onClose}>Cancelar</Button></div>
    </div>
  </Dialog>;
}
