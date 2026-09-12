import { describe, expect, it } from 'vitest';
import { formatTime, formatDurationHuman } from '../utils/formatTime';
import { getDaysInCurrentMonth, getJourneyDay } from '../utils/journey';
import { getLevelInfo, calculateStreak, calculateTaskProgress } from '../utils/gamification';
import { stepsToCalories, stepsToDistanceKm, countWords } from '../utils/healthCalculations';

describe('formatTime utils', () => {
  it('formats seconds into mm:ss format', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(5)).toBe('0:05');
    expect(formatTime(65)).toBe('1:05');
    expect(formatTime(125)).toBe('2:05');
    expect(formatTime(3600)).toBe('60:00');
  });

  it('handles negative or invalid seconds safely', () => {
    expect(formatTime(-10)).toBe('0:00');
    expect(formatTime(NaN)).toBe('0:00');
  });

  it('formats duration into human readable text', () => {
    expect(formatDurationHuman(1800)).toBe('30min');
    expect(formatDurationHuman(3600)).toBe('1h 0min');
    expect(formatDurationHuman(3720)).toBe('1h 2min');
  });
});

describe('journey utils', () => {
  it('returns days in current month correctly', () => {
    const febNonLeap = new Date(2023, 1, 1);
    expect(getDaysInCurrentMonth(febNonLeap)).toBe(28);

    const febLeap = new Date(2024, 1, 1);
    expect(getDaysInCurrentMonth(febLeap)).toBe(29);

    const jan = new Date(2024, 0, 15);
    expect(getDaysInCurrentMonth(jan)).toBe(31);
  });

  it('calculates journey day correctly', () => {
    expect(getJourneyDay(undefined)).toBe(1);
    expect(getJourneyDay('')).toBe(1);
    expect(getJourneyDay('invalid-date')).toBe(1);

    const today = new Date(2026, 8, 12); // 12 de Setembro
    const startSameDay = '2026-09-12';
    expect(getJourneyDay(startSameDay, today)).toBe(1);

    const start5DaysAgo = '2026-09-07';
    expect(getJourneyDay(start5DaysAgo, today)).toBe(6);
  });
});

describe('gamification utils', () => {
  it('calculates level info for level 0 and above', () => {
    const lvl0 = getLevelInfo(0);
    expect(lvl0.lIdx).toBe(0);
    expect(lvl0.lv.name).toBe('Iniciante');
    expect(lvl0.xpPct).toBe(0);

    const lvlHalf = getLevelInfo(150);
    expect(lvlHalf.lIdx).toBe(0);
    expect(lvlHalf.xpIn).toBe(150);
    expect(lvlHalf.xpPct).toBe(75); // 150 / 201 = 74.6% -> 75%

    const lvlHigh = getLevelInfo(999999);
    expect(lvlHigh.isMaxLevel).toBe(true);
    expect(lvlHigh.xpPct).toBe(100);
  });

  it('calculates streak backwards from currentDay', () => {
    const days: Record<string, { completed?: boolean }> = {
      '1': { completed: true },
      '2': { completed: true },
      '3': { completed: true },
      '4': { completed: false },
      '5': { completed: true },
    };

    expect(calculateStreak(days, 5)).toBe(1);
    expect(calculateStreak(days, 3)).toBe(3);
    expect(calculateStreak(days, 4)).toBe(0);
    expect(calculateStreak({}, 5)).toBe(0);
  });

  it('calculates task progress percentage', () => {
    expect(calculateTaskProgress([])).toBe(0);
    const tasks = new Array(24).fill(false);
    tasks[0] = true;
    tasks[1] = true;
    tasks[2] = true;
    // 3 / 20 = 15%
    expect(calculateTaskProgress(tasks)).toBe(15);
  });
});

describe('healthCalculations utils', () => {
  it('calculates calories from steps correctly', () => {
    expect(stepsToCalories(0)).toBe(0);
    expect(stepsToCalories(1000)).toBe(40);
    expect(stepsToCalories(6000)).toBe(240);
  });

  it('calculates distance in km from steps correctly', () => {
    expect(stepsToDistanceKm(0)).toBe('0.0');
    expect(stepsToDistanceKm(2000)).toBe('1.5');
    expect(stepsToDistanceKm(6000)).toBe('4.5');
  });

  it('counts words accurately', () => {
    expect(countWords('')).toBe(0);
    expect(countWords('   ')).toBe(0);
    expect(countWords('olá mundo')).toBe(2);
    expect(countWords('  um   dois  três  ')).toBe(3);
  });
});
