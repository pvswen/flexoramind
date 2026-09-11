import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { useLocalDraft } from '../hooks/useLocalDraft';
import { dailyOverview, type DailyCheckinPatch } from '../domain/product';
import { Alert, Button } from './ui';

export function useTodayWellbeing() {
  const { state } = useAppContext();
  const day = useLocalDateKey();
  return dailyOverview(state, day);
}

const MOODS = ['Muito baixo', 'Baixo', 'Neutro', 'Bom', 'Ótimo'];
const ENERGIES = ['Muito baixa', 'Baixa', 'Moderada', 'Alta', 'Muito alta'];

/** A shared form over the existing dailyCheckins store; only touched fields are patched. */
export function DailyCheckin({ mode = 'all', onSkip }: { mode?: 'all' | 'wellbeing' | 'sleep'; onSkip?: () => void }) {
  const { user, saveCheckin, syncStatus, completeRoutineActivity } = useAppContext();
  const current = useTodayWellbeing();
  const source = { mood: String(current.mood ?? ''), energy: String(current.energy ?? ''), sleepHours: String(current.sleepHours ?? ''), sleepQuality: String(current.sleepQuality ?? ''), moodChanged: false, energyChanged: false, sleepChanged: false, qualityChanged: false };
  const local = useLocalDraft(`flexoramind:checkin-draft:${user?.uid || 'public'}:${current.day}:${mode}`, source);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const save = () => {
    const d = local.draft;
    if (d.sleepChanged && d.sleepHours !== '' && (!Number.isFinite(Number(d.sleepHours)) || Number(d.sleepHours) < 0 || Number(d.sleepHours) > 24)) { setError('Informe uma duração de sono entre 0 e 24 horas.'); return; }
    const patch: DailyCheckinPatch = { date: current.day };
    if (mode !== 'sleep' && d.moodChanged && d.mood) patch.mood = Number(d.mood);
    if (mode !== 'sleep' && d.energyChanged && d.energy) patch.energy = Number(d.energy);
    if (mode !== 'wellbeing' && d.sleepChanged && d.sleepHours !== '') patch.sleepHours = Number(d.sleepHours);
    if (mode !== 'wellbeing' && d.qualityChanged && d.sleepQuality) patch.sleepQuality = Number(d.sleepQuality);
    if (Object.keys(patch).length === 1) { setMessage('Nenhuma alteração. Os registros anteriores foram mantidos.'); return; }
    saveCheckin(patch);
    completeRoutineActivity({ kind: mode === 'sleep' ? 'sleep' : 'checkin', id: current.day, date: current.day });
    local.clear(); setError(''); setMessage('Registro salvo neste dispositivo.');
  };
  const choices = (field: 'mood' | 'energy', label: string, labels: string[]) => <fieldset className="product-field"><legend>{label} <span className="product-muted">· opcional</span></legend><div className="product-choice-row">{labels.map((name, index) => <Button variant="secondary" key={name} aria-label={`${label}: ${name}`} aria-pressed={local.draft[field] === String(index + 1)} onClick={() => { local.update({ [field]: String(index + 1), [`${field}Changed`]: true }); setMessage(''); }}>{name}</Button>)}</div></fieldset>;
  return <div className="product-form product-checkin">
    {mode !== 'sleep' && <>{choices('mood', 'Humor', MOODS)}{choices('energy', 'Energia', ENERGIES)}</>}
    {mode !== 'wellbeing' && <div className="product-two-columns"><div className="product-field"><label htmlFor={`sleep-hours-${mode}`}>Horas de sono <span className="product-muted">· opcional</span></label><input id={`sleep-hours-${mode}`} type="number" inputMode="decimal" min="0" max="24" step="0.25" placeholder="Não informado" value={local.draft.sleepHours} aria-invalid={!!error} aria-describedby={error ? `checkin-error-${mode}` : undefined} onChange={e => { local.update({ sleepHours: e.target.value, sleepChanged: true }); setError(''); }} /></div>{mode === 'sleep' && <div className="product-field"><label htmlFor="sleep-quality">Qualidade percebida · opcional</label><select id="sleep-quality" value={local.draft.sleepQuality} onChange={e => local.update({ sleepQuality: e.target.value, qualityChanged: true })}><option value="">Não informado</option>{MOODS.map((label, index) => <option key={label} value={index + 1}>{index + 1} / 5</option>)}</select></div>}</div>}
    {error && <div id={`checkin-error-${mode}`}><Alert tone="error">{error}</Alert></div>}{local.error && <Alert tone="error">{local.error}</Alert>}
    <div className="ui-actions"><Button onClick={save}>Salvar {mode === 'sleep' ? 'sono' : 'check-in'}</Button>{onSkip && <Button variant="secondary" onClick={onSkip}>Pular por agora</Button>}</div>
    <p className="product-status" role="status">{local.dirty ? 'Rascunho protegido neste dispositivo.' : message ? `${message} ${syncStatus === 'saved' ? 'Sincronizado.' : 'Sincronização pendente.'}` : 'Preencha apenas o que quiser. Seu registro aparece também nas outras áreas.'}</p>
  </div>;
}
