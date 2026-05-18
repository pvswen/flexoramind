/**
 * Sistema de Notificações Inteligentes - 100% Web, Sem Custos de API
 * 
 * Funcionalidades:
 * - Agendamento local de notificações
 * - Lembretes contextuais baseados em regras simples (if-then)
 * - Notificações de metas e streaks
 * - Sem dependência de servidor externo para notificações básicas
 */

import { Goal } from '../context/AppContext';

export interface ScheduledNotification {
  id: string;
  title: string;
  body: string;
  scheduledTime: number; // timestamp
  type: 'goal' | 'streak' | 'reminder' | 'routine';
  data?: Record<string, unknown>;
}

export interface NotificationRule {
  id: string;
  condition: () => boolean;
  message: string;
  priority: 'low' | 'medium' | 'high';
  maxFrequency: number; // max vezes por dia
  lastTriggered?: number;
}

// Regras de notificação baseadas em dados locais (sem AI)
const createNotificationRules = (
  goals: Goal[],
  streakDays: number,
  lastWorkoutDate: string | null,
  lastMeditationDate: string | null,
  sleepAverage: number,
  hydrationAverage: number
): NotificationRule[] => {
  const today = new Date().toISOString().split('T')[0];
  const rules: NotificationRule[] = [];

  // Regra 1: Meta próxima de concluir (80%+)
  goals.forEach(goal => {
    if (goal.isActive && !goal.completedAt) {
      const progress = (goal.currentValue / goal.targetValue) * 100;
      if (progress >= 80 && progress < 100) {
        rules.push({
          id: `goal-near-${goal.id}`,
          condition: () => true,
          message: `🏆 Quase lá! "${goal.title}" está ${Math.round(progress)}% completa.`,
          priority: 'high',
          maxFrequency: 1,
        });
      }
    }
  });

  // Regra 2: Streak a perder (não fez check-in hoje)
  if (streakDays > 0) {
    rules.push({
      id: 'streak-risk',
      condition: () => !lastWorkoutDate || lastWorkoutDate !== today,
      message: `🔥 Sua sequência de ${streakDays} dias está em risco! Faça algo hoje.`,
      priority: 'high',
      maxFrequency: 1,
    });
  }

  // Regra 3: Sono insuficiente
  if (sleepAverage > 0 && sleepAverage < 6) {
      rules.push({
      id: 'sleep-low',
      condition: () => true,
      message: `😴 Você dormiu em média ${sleepAverage.toFixed(1)}h. Que tal uma meditação hoje?`,
      priority: 'medium',
      maxFrequency: 1,
    });
  }

  // Regra 4: Hidratação baixa
  if (hydrationAverage > 0 && hydrationAverage < 1500) {
    rules.push({
      id: 'hydration-low',
      condition: () => true,
      message: `💧 Você bebeu em média ${Math.round(hydrationAverage)}ml. Meta: 2000ml!`,
      priority: 'low',
      maxFrequency: 2,
    });
  }

  // Regra 5: Não treinou há 3+ dias
  if (lastWorkoutDate) {
    const lastWorkout = new Date(lastWorkoutDate);
    const daysSince = Math.floor((Date.now() - lastWorkout.getTime()) / (1000 * 60 * 60 * 24));
    if (daysSince >= 3) {
      rules.push({
        id: 'workout-gap',
        condition: () => true,
        message: `💪 Faz ${daysSince} dias que você não treina. Vamos começar de leve?`,
        priority: 'medium',
        maxFrequency: 1,
      });
    }
  }

  // Regra 6: Não meditou há 7+ dias
  if (lastMeditationDate) {
    const lastMeditation = new Date(lastMeditationDate);
    const daysSince = Math.floor((Date.now() - lastMeditation.getTime()) / (1000 * 60 * 60 * 24));
    if (daysSince >= 7) {
      rules.push({
        id: 'meditation-gap',
        condition: () => true,
        message: `🧘 Já faz uma semana sem meditar. 5 minutos fazem diferença!`,
        priority: 'low',
        maxFrequency: 1,
      });
    }
  }

  return rules;
};

// Agendar notificação local (usa Service Worker se disponível)
export const scheduleLocalNotification = async (
  notification: Omit<ScheduledNotification, 'id'>
): Promise<string> => {
  const id = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const fullNotification: ScheduledNotification = { ...notification, id };

  // Verificar se Notification API é suportada
  if (!('Notification' in window)) {
    console.warn('Notifications not supported');
    return id;
  }

  // Verificar permissão
  if (Notification.permission !== 'granted') {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      console.warn('Notification permission denied');
      return id;
    }
  }

  // Agendar notificação usando setTimeout (fallback simples)
  const delay = notification.scheduledTime - Date.now();
  if (delay > 0) {
    setTimeout(() => {
      showLocalNotification(fullNotification);
    }, delay);
  } else {
    // Se já passou, mostrar imediatamente
    showLocalNotification(fullNotification);
  }

  // Salvar no localStorage para persistência
  const scheduled = JSON.parse(localStorage.getItem('scheduledNotifications') || '[]');
  scheduled.push(fullNotification);
  localStorage.setItem('scheduledNotifications', JSON.stringify(scheduled));

  return id;
};

// Mostrar notificação imediata
export const showLocalNotification = (notification: ScheduledNotification): void => {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return;
  }

  try {
    new Notification(notification.title, {
      body: notification.body,
      icon: '/icon-192x192.png',
      badge: '/icon-72x72.png',
      tag: notification.id,
      requireInteraction: notification.type === 'goal',
      data: notification.data,
    });
  } catch (error) {
    console.error('Error showing notification:', error);
  }
};

// Cancelar notificação agendada
export const cancelScheduledNotification = (id: string): void => {
  const scheduled = JSON.parse(localStorage.getItem('scheduledNotifications') || '[]');
  const filtered = scheduled.filter((n: ScheduledNotification) => n.id !== id);
  localStorage.setItem('scheduledNotifications', JSON.stringify(filtered));
};

// Verificar e disparar notificações baseadas em regras
export const checkAndTriggerRuleBasedNotifications = (
  userData: {
    goals: Goal[];
    streakDays: number;
    lastWorkoutDate: string | null;
    lastMeditationDate: string | null;
    sleepAverage: number;
    hydrationAverage: number;
  }
): void => {
  const rules = createNotificationRules(
    userData.goals,
    userData.streakDays,
    userData.lastWorkoutDate,
    userData.lastMeditationDate,
    userData.sleepAverage,
    userData.hydrationAverage
  );

  const triggeredToday = JSON.parse(localStorage.getItem('notificationsTriggeredToday') || '{}');
  const today = new Date().toISOString().split('T')[0];

  // Reset contador se for novo dia
  if (triggeredToday.date !== today) {
    triggeredToday.date = today;
    triggeredToday.counts = {};
  }

  rules.forEach(rule => {
    const count = triggeredToday.counts[rule.id] || 0;
    
    // Verificar se já atingiu limite de frequência
    if (count >= rule.maxFrequency) {
      return;
    }

    // Verificar condição
    if (rule.condition()) {
      // Verificar se já foi disparado recentemente (evitar spam)
      const lastTriggered = rule.lastTriggered || 0;
      const hoursSinceLastTrigger = (Date.now() - lastTriggered) / (1000 * 60 * 60);
      
      if (hoursSinceLastTrigger >= 4) { // Mínimo 4h entre notificações da mesma regra
        showLocalNotification({
          id: rule.id,
          title: 'FlexoraMind',
          body: rule.message,
          scheduledTime: Date.now(),
          type: 'reminder',
        });

        // Atualizar contadores
        triggeredToday.counts[rule.id] = count + 1;
        rule.lastTriggered = Date.now();
        
        localStorage.setItem('notificationsTriggeredToday', JSON.stringify(triggeredToday));
      }
    }
  });
};

// Agendar lembrete diário de meta
export const scheduleGoalReminder = async (goal: Goal, hour: number, minute: number): Promise<string> => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(hour, minute, 0, 0);

  return await scheduleLocalNotification({
    title: '🎯 Lembrete de Meta',
    body: `Não esqueça: "${goal.title}" (${goal.currentValue}/${goal.targetValue} ${goal.unit})`,
    scheduledTime: tomorrow.getTime(),
    type: 'goal',
    data: { goalId: goal.id },
  });
};

// Agendar lembrete de streak (1h antes de perder)
export const scheduleStreakReminder = async (streakDays: number): Promise<string> => {
  const evening = new Date();
  evening.setHours(20, 0, 0, 0);

  // Se já passou das 20h, agendar para amanhã
  if (evening.getTime() < Date.now()) {
    evening.setDate(evening.getDate() + 1);
  }

  return await scheduleLocalNotification({
    title: '🔥 Sequência em Risco!',
    body: `Você tem ${streakDays} dias de sequência. Faça algo hoje para manter!`,
    scheduledTime: evening.getTime(),
    type: 'streak',
  });
};

// Inicializar sistema de notificações
export const initializeNotificationSystem = async (): Promise<boolean> => {
  if (!('Notification' in window)) {
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};

// Limpar notificações antigas (manter só últimas 50)
export const cleanupOldNotifications = (): void => {
  const scheduled = JSON.parse(localStorage.getItem('scheduledNotifications') || '[]');
  const now = Date.now();
  
  // Remover notificações passadas e manter só as 50 mais recentes
  const validNotifications = scheduled
    .filter((n: ScheduledNotification) => n.scheduledTime > now || n.scheduledTime > now - 86400000) // últimas 24h
    .sort((a: ScheduledNotification, b: ScheduledNotification) => b.scheduledTime - a.scheduledTime)
    .slice(0, 50);
  
  localStorage.setItem('scheduledNotifications', JSON.stringify(validNotifications));
};
