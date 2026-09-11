import { useRef, useState } from 'react';
import { useAppContext, type CustomMeal } from '../context/AppContext';
import { useBilling } from '../billing/BillingContext';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { useLocalDraft } from '../hooks/useLocalDraft';
import { addCalendarDays, parseDateKey } from '../utils/dateKey';
import { dailyOverview } from '../domain/product';
import { PageHero } from '../components/PageHero';
import { Alert, Button, Dialog, EmptyState, Surface } from '../components/ui';

function MealForm({ day, storageDay, meal, onClose }: { day: string; storageDay: string; meal: CustomMeal | null; onClose: () => void }) {
  const { user, addCustomMeal, updateCustomMeal, completeRoutineActivity } = useAppContext();
  const local = useLocalDraft(`flexoramind:meal-draft:${user?.uid || 'public'}:${day}:${meal?.id || 'new'}`, { name: meal?.name || '', portion: meal?.portion || '', kcal: meal && meal.caloriesProvided !== false ? String(meal.kcal) : '', protein: String(meal?.protein ?? ''), carbs: String(meal?.carbs ?? ''), fat: String(meal?.fat ?? '') });
  const [error, setError] = useState('');
  const recordId = useRef(meal?.id || crypto.randomUUID());
  const save = () => {
    const d = local.draft;
    if (!d.name.trim() || !d.portion.trim()) { setError('Informe o nome da refeição e a porção, como “1 prato”.'); return; }
    if ([d.kcal, d.protein, d.carbs, d.fat].some(value => value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0))) { setError('Valores nutricionais devem ser números iguais ou maiores que zero, ou ficar vazios.'); return; }
    const value = { ...meal, name: d.name.trim(), portion: d.portion.trim(), type: meal?.type || 'Refeição', loggedOn: day, kcal: d.kcal === '' ? 0 : Number(d.kcal), caloriesProvided: d.kcal !== '', ings: meal?.ings || [], protein: d.protein === '' ? undefined : Number(d.protein), carbs: d.carbs === '' ? undefined : Number(d.carbs), fat: d.fat === '' ? undefined : Number(d.fat) };
    if (meal) updateCustomMeal(storageDay, { ...value, id: meal.id });
    else addCustomMeal(storageDay, { ...value, id: recordId.current });
    completeRoutineActivity({ kind: 'meal', id: recordId.current, date: day });
    local.clear(); onClose();
  };
  return <Dialog title={meal ? 'Editar refeição' : 'Registrar refeição'} onClose={onClose}><div className="product-form"><label className="product-field">Nome<input autoFocus maxLength={160} placeholder="Ex.: Arroz, feijão e legumes" value={local.draft.name} onChange={e => local.update({ name: e.target.value })} /></label><label className="product-field">Porção<input maxLength={100} placeholder="Ex.: 1 prato" value={local.draft.portion} onChange={e => local.update({ portion: e.target.value })} /></label><details><summary>Informações nutricionais · opcionais</summary><div className="product-two-columns mt-4">{([['kcal', 'Calorias (kcal)'], ['protein', 'Proteína (g)'], ['carbs', 'Carboidratos (g)'], ['fat', 'Gorduras (g)']] as const).map(([field, label]) => <label key={field} className="product-field">{label}<input type="number" min="0" step="any" inputMode="decimal" placeholder="Não informado" value={local.draft[field]} onChange={e => local.update({ [field]: e.target.value })} /></label>)}</div></details>{error && <Alert tone="error">{error}</Alert>}{local.error && <Alert tone="error">{local.error}</Alert>}<div className="ui-actions"><Button onClick={save}>Salvar refeição</Button><Button variant="secondary" onClick={onClose}>Continuar depois</Button></div><p className="product-status">Ao sair, o rascunho permanece neste dispositivo.</p></div></Dialog>;
}

export function MealJournal({ onOpenPlanning }: { onOpenPlanning: () => void }) {
  const { state, deleteCustomMeal, syncStatus } = useAppContext();
  const { entitlements, openUpgrade } = useBilling();
  const currentDay = useLocalDateKey();
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const cutoff = Number.isFinite(entitlements.historyDays) ? addCalendarDays(currentDay, 1 - entitlements.historyDays) : '';
  const today = selectedDay && selectedDay >= cutoff && selectedDay <= currentDay ? selectedDay : currentDay;
  const storageDay = today;
  const records = dailyOverview(state, today).meals;
  const meals = records.map(record => record.meal);
  const storedOn = (meal: CustomMeal) => records.find(record => record.meal.id === meal.id)?.storageDay || today;
  const [editor, setEditor] = useState<CustomMeal | 'new' | null>(null);
  const [remove, setRemove] = useState<CustomMeal | null>(null);
  return <div className="app-page-spacing app-page-stack"><PageHero eyebrow="Alimentação" title={today === currentDay ? 'Refeições de hoje' : `Refeições de ${parseDateKey(today).toLocaleDateString('pt-BR')}`} description="Registre o que você comeu e a porção. Informações nutricionais são opcionais." />
    <Surface><label className="product-field">Data do registro<input type="date" min={cutoff || undefined} max={currentDay} value={today} onChange={event => { try { parseDateKey(event.target.value); if (event.target.value >= cutoff && event.target.value <= currentDay) setSelectedDay(event.target.value); } catch { /* Wait for a valid date. */ } }} /></label></Surface>
    <Surface><div className="product-section-title"><h2>Seus registros</h2><Button onClick={() => { if (meals.length >= entitlements.maxCustomMealsPerDay) { openUpgrade('custom_meals', 'meal-journal'); return; } setEditor('new'); }}>Registrar refeição</Button></div>{!meals.length ? <EmptyState title="Nenhuma refeição registrada nesta data">Ausência de registro não significa consumo zero.</EmptyState> : <ul className="product-record-list">{meals.map(meal => <li key={meal.id}><div className="product-record-main"><strong>{meal.name}</strong><p>{meal.portion || 'Porção não informada'}</p><details><summary>Detalhes nutricionais</summary><p>{meal.caloriesProvided !== false ? `${meal.kcal} kcal informadas` : 'Calorias não informadas'}</p>{meal.protein !== undefined && <p>Proteína: {meal.protein} g</p>}</details></div><div className="ui-actions"><Button variant="secondary" onClick={() => setEditor(meal)}>Editar</Button><Button variant="danger" onClick={() => setRemove(meal)}>Excluir</Button></div></li>)}</ul>}<p role="status" className="product-status mt-4">{syncStatus === 'saved' ? 'Registros sincronizados.' : 'Registros locais · sincronização pendente.'}</p></Surface>
    <Surface><details><summary>Planejamento alimentar e ferramentas avançadas</summary><p className="product-muted mt-4">Cardápio semanal, registros anteriores sem data, ingredientes, macros e lista de compras continuam disponíveis. O cardápio é planejamento, não consumo registrado.</p><Button className="mt-4" variant="secondary" onClick={onOpenPlanning}>Abrir planejamento e histórico anterior</Button></details></Surface>
    {editor && <MealForm key={editor === 'new' ? today : editor.id} day={today} storageDay={editor === 'new' ? storageDay : storedOn(editor)} meal={editor === 'new' ? null : editor} onClose={() => setEditor(null)} />}
    {remove && <Dialog title="Excluir esta refeição?" onClose={() => setRemove(null)}><p>Somente {remove.name} será removida. As outras refeições permanecem.</p><div className="ui-actions mt-4"><Button variant="danger" onClick={() => { deleteCustomMeal(storedOn(remove), remove.id); setRemove(null); }}>Excluir refeição</Button><Button variant="secondary" onClick={() => setRemove(null)}>Manter refeição</Button></div></Dialog>}
  </div>;
}
