import type { Entitlements, BillingPlan } from '../billing/entitlements';
import { FREE_ENTITLEMENTS } from '../billing/entitlements';

export type FeatureId =
  | 'premium_themes'
  | 'custom_themes'
  | 'custom_workouts'
  | 'custom_meals'
  | 'advanced_reminders'
  | 'supplement_protocols'
  | 'premium_share_templates'
  | 'remove_share_watermark'
  | 'advanced_analytics'
  | 'export_reports'
  | 'crisis_mode';

export type FeatureDefinition = {
  id: FeatureId;
  label: string;
  description: string;
  tab?: string;
  minimumPlan: BillingPlan;
  entitlement?: keyof Omit<Entitlements, 'plan'>;
  freeLimit?: number;
  upsellTitle: string;
  upsellBody: string;
};

export const FEATURE_REGISTRY: Record<FeatureId, FeatureDefinition> = {
  premium_themes: {
    id: 'premium_themes',
    label: 'Temas premium',
    description: 'Paletas especiais com mais personalidade visual.',
    tab: 'customizacao',
    minimumPlan: 'pro',
    entitlement: 'premiumThemes',
    upsellTitle: 'Libere os temas premium',
    upsellBody: 'O Pro abre as paletas especiais sem bloquear seus temas essenciais.',
  },
  custom_themes: {
    id: 'custom_themes',
    label: 'Temas personalizados',
    description: 'Crie e mantenha paletas próprias.',
    tab: 'customizacao',
    minimumPlan: 'pro',
    entitlement: 'maxCustomThemes',
    freeLimit: FREE_ENTITLEMENTS.maxCustomThemes,
    upsellTitle: 'Crie mais temas próprios',
    upsellBody: 'O plano gratuito permite 1 tema personalizado. No Pro, a criação fica ilimitada.',
  },
  custom_workouts: {
    id: 'custom_workouts',
    label: 'Treinos personalizados',
    description: 'Monte séries próprias além dos treinos base.',
    tab: 'treinos',
    minimumPlan: 'pro',
    entitlement: 'maxCustomWorkouts',
    freeLimit: FREE_ENTITLEMENTS.maxCustomWorkouts,
    upsellTitle: 'Monte mais séries personalizadas',
    upsellBody: 'O Free mantém até 2 séries personalizadas. No Pro, você cria quantas precisar.',
  },
  custom_meals: {
    id: 'custom_meals',
    label: 'Refeições personalizadas',
    description: 'Adicione refeições próprias ao plano do dia.',
    tab: 'refeicoes',
    minimumPlan: 'pro',
    entitlement: 'maxCustomMealsPerDay',
    freeLimit: FREE_ENTITLEMENTS.maxCustomMealsPerDay,
    upsellTitle: 'Adicione mais refeições ao dia',
    upsellBody: 'O Free permite 2 refeições personalizadas por dia. No Pro, o limite deixa de existir.',
  },
  advanced_reminders: {
    id: 'advanced_reminders',
    label: 'Lembretes personalizados',
    description: 'Crie mais lembretes recorrentes para rotina, treinos e mente.',
    tab: 'calendario',
    minimumPlan: 'pro',
    entitlement: 'maxAdvancedReminders',
    freeLimit: FREE_ENTITLEMENTS.maxAdvancedReminders,
    upsellTitle: 'Crie mais lembretes personalizados',
    upsellBody: 'O Free mantém até 2 lembretes personalizados. No Pro, você pode criar quantos precisar.',
  },
  supplement_protocols: {
    id: 'supplement_protocols',
    label: 'Protocolos de suplementos',
    description: 'Monte mais protocolos de suplementos com dose, horario e acompanhamento.',
    tab: 'saude',
    minimumPlan: 'pro',
    entitlement: 'maxSupplementProtocols',
    freeLimit: FREE_ENTITLEMENTS.maxSupplementProtocols,
    upsellTitle: 'Crie mais protocolos de suplementos',
    upsellBody: 'O Free permite 1 suplemento no plano do dia. No Pro, você acompanha protocolos completos sem esse limite.',
  },
  premium_share_templates: {
    id: 'premium_share_templates',
    label: 'Templates premium de compartilhamento',
    description: 'Variações visuais avançadas para cards de progresso.',
    tab: 'compartilhar',
    minimumPlan: 'pro',
    entitlement: 'premiumShareTemplates',
    upsellTitle: 'Use modelos premium',
    upsellBody: 'O compartilhamento básico continua gratuito. O Pro libera modelos visuais especiais.',
  },
  remove_share_watermark: {
    id: 'remove_share_watermark',
    label: 'Remover marca do app',
    description: 'Exportar cards sem marca FlexoraMind.',
    tab: 'compartilhar',
    minimumPlan: 'pro',
    entitlement: 'removeShareWatermark',
    upsellTitle: 'Compartilhe sem marca d’água',
    upsellBody: 'O Pro permite exportar cards sem a marca do app quando esse formato estiver disponível.',
  },
  advanced_analytics: {
    id: 'advanced_analytics',
    label: 'Relatórios avançados',
    description: 'Tendências e correlações de longo prazo.',
    minimumPlan: 'pro',
    entitlement: 'advancedAnalytics',
    upsellTitle: 'Veja análises avançadas',
    upsellBody: 'O Pro libera relatórios mais profundos sem limitar os registros diários.',
  },
  export_reports: {
    id: 'export_reports',
    label: 'Exportação de relatórios',
    description: 'Exportar dados e relatórios em formatos externos.',
    minimumPlan: 'pro',
    entitlement: 'exportReports',
    upsellTitle: 'Exporte seus relatórios',
    upsellBody: 'O Pro libera exportações quando os relatórios avançados estiverem ativos.',
  },
  crisis_mode: {
    id: 'crisis_mode',
    label: 'Emergência',
    description: 'Apoio imediato e técnicas básicas de segurança emocional.',
    tab: 'crise',
    minimumPlan: 'free',
    upsellTitle: 'Emergência é gratuita',
    upsellBody: 'Recursos de crise e apoio imediato permanecem livres para todos.',
  },
};

export function getFeatureDefinition(featureId: FeatureId) {
  return FEATURE_REGISTRY[featureId];
}

export function canUseFeature(featureId: FeatureId, entitlements: Entitlements, currentCount = 0) {
  const feature = getFeatureDefinition(featureId);
  if (feature.minimumPlan === 'free') return true;
  if (!feature.entitlement) return entitlements.plan === 'pro';

  const entitlement = entitlements[feature.entitlement];
  if (typeof entitlement === 'boolean') return entitlement;
  if (typeof entitlement === 'number') return currentCount < entitlement;
  return false;
}
