import { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { useLocalDraft } from '../../hooks/useLocalDraft';
import { calendarDayDifference } from '../../utils/dateKey';
import { composeDiaryText, countDiaryWords, splitDiaryText } from '../../lib/diary';
import { DailyCheckin, useTodayWellbeing } from '../../components/DailyCheckin';
import { PageHero } from '../../components/PageHero';
import { Alert, Button, Dialog, Surface } from '../../components/ui';

export function DiarioPage({ setActiveTab, setActiveSubTab }: { setActiveTab: (id: string) => void; setActiveSubTab: (id: string | null) => void }) {
  const { state, user, saveDiary, syncStatus, completeRoutineActivity } = useAppContext();
  const today = useTodayWellbeing();
  let legacyKey = '1';
  try { legacyKey = String(Math.max(1, calendarDayDifference(today.day, state.startDate) + 1)); } catch { /* New profile. */ }
  const key = state.diary[today.day] ? today.day : legacyKey;
  const entry = state.diary[key];
  const parsed = splitDiaryText(entry?.text);
  // Keep the existing draft key and shape so already-written text is recovered.
  const local = useLocalDraft(`flexoramind:diary-draft:${user?.uid || 'public'}:${key}`, { text: parsed.body, gratitude: parsed.gratitude, mood: entry?.mood ?? 0, energy: entry?.energy ?? 0 });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [clearOpen, setClearOpen] = useState(false);
  const save = () => {
    if (!local.draft.text.trim() && !local.draft.gratitude.trim()) { setError('Escreva algo antes de salvar.'); return; }
    // Keep practice markers and tags even if another area recorded a practice while writing.
    const current = state.diary[key];
    const activityLines = splitDiaryText(current?.text).activityLines;
    const text = composeDiaryText([local.draft.text.trim(), ...activityLines].filter(Boolean).join('\n\n'), local.draft.gratitude);
    saveDiary(key, { ...current, text, mood: today.mood ?? current?.mood ?? 0, energy: today.energy ?? current?.energy ?? 0, tags: current?.tags || [], wc: countDiaryWords(text), ts: Date.now() });
    completeRoutineActivity({ kind: 'diary', id: key, date: today.day });
    local.clear(); setError(''); setMessage('Anotação salva neste dispositivo.');
  };
  return <div className="app-page-spacing app-page-stack"><PageHero eyebrow="Um espaço privado" title="Seu diário" description="Escreva livremente. Não há quantidade de palavras ou frequência a cumprir." />
    <Surface><div className="product-form"><label className="product-field">O que você gostaria de registrar?<textarea autoFocus value={local.draft.text} placeholder="Comece por onde quiser…" onChange={e => { local.update({ text: e.target.value }); setMessage(''); }} /></label><details><summary>Uma gratidão ou algo que funcionou · opcional</summary><label className="product-field mt-4">Sua anotação<input value={local.draft.gratitude} onChange={e => local.update({ gratitude: e.target.value })} /></label></details>{error && <Alert tone="error">{error}</Alert>}{local.error && <Alert tone="error">{local.error}</Alert>}<div className="ui-actions"><Button onClick={save}>Salvar anotação</Button><Button variant="secondary" onClick={() => { setActiveSubTab('diario-historico'); setActiveTab('calendario'); }}>Ver histórico</Button><Button variant="secondary" onClick={() => setClearOpen(true)}>Limpar escrita</Button></div><p className="product-status" role="status">{local.dirty ? 'Rascunho protegido neste dispositivo.' : message ? `${message} ${syncStatus === 'saved' ? 'Sincronizado.' : 'Sincronização pendente.'}` : entry ? 'Anotação carregada. Você pode continuar escrevendo.' : 'Seu texto fica na sua conta; compartilhar é sempre uma escolha separada.'}</p></div></Surface>
    <Surface><h2>Como você está hoje</h2><p className="product-muted">Humor: {today.mood ? `${today.mood}/5` : 'não informado'} · Energia: {today.energy ? `${today.energy}/5` : 'não informada'}. Você não precisa preencher novamente.</p><details className="mt-4"><summary>Editar o check-in do dia</summary><div className="mt-4"><DailyCheckin mode="wellbeing" /></div></details></Surface>
    {clearOpen && <Dialog title="Limpar a escrita?" onClose={() => setClearOpen(false)}><p>Apenas o texto em edição será limpo. O registro salvo e as práticas vinculadas continuam preservados.</p><div className="ui-actions mt-4"><Button variant="danger" onClick={() => { local.update({ text: '', gratitude: '' }); setClearOpen(false); }}>Limpar rascunho</Button><Button variant="secondary" onClick={() => setClearOpen(false)}>Manter escrita</Button></div></Dialog>}
  </div>;
}
