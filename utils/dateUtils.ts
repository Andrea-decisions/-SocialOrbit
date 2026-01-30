
import { Frequency, Visit } from '../types';

/**
 * Gets the ISO week number for a given date.
 */
export const getWeekNumber = (date: Date): number => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
};

/**
 * Gets the Day of Year (1-366)
 */
export const getDayOfYear = (date: Date): number => {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = (date.getTime() - start.getTime()) + ((start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000);
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
};

// Added getAllWeeks to fix the import error in App.tsx
/**
 * Generates an array of all 52 weeks in a standard year for display.
 */
export const getAllWeeks = () => {
  return Array.from({ length: 52 }, (_, i) => ({
    number: i + 1,
    label: `Week ${i + 1}`
  }));
};

/**
 * Checks if a specific visit overlaps a given week.
 */
export const isVisitInWeek = (visit: Visit, week: number, targetYear?: number) => {
  const start = new Date(visit.startDate);
  const end = new Date(visit.endDate);
  
  if (targetYear) {
    const yearStart = new Date(targetYear, 0, 1);
    const yearEnd = new Date(targetYear, 11, 31);
    if (end < yearStart || start > yearEnd) return false;
    
    // Simplistic week range for the specific year
    const weekStart = new Date(targetYear, 0, 1 + (week - 1) * 7);
    const weekEnd = new Date(targetYear, 0, 1 + week * 7 - 1);
    return (start <= weekEnd && end >= weekStart);
  } else {
    // Pattern mode: Does this week fall between start and end week?
    const sW = getWeekNumber(start);
    const eW = getWeekNumber(end);
    
    // If it spans multiple years, it covers all weeks in between
    const totalDays = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
    if (totalDays >= 365) return true;

    if (start.getFullYear() === end.getFullYear()) {
      return week >= sW && week <= eW;
    } else {
      // Wraps around the new year
      return week >= sW || week <= eW;
    }
  }
};

/**
 * Pattern-specific check: Is this "day of year" (1-365) active for this visit?
 */
export const isVisitInDayOfPattern = (visit: Visit, dayOfYear: number) => {
  const start = new Date(visit.startDate);
  const end = new Date(visit.endDate);
  
  const totalDays = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
  if (totalDays >= 365) return true;

  const sD = getDayOfYear(start);
  const eD = getDayOfYear(end);

  if (start.getFullYear() === end.getFullYear()) {
    return dayOfYear >= sD && dayOfYear <= eD;
  } else {
    // Wrap around year boundary
    return dayOfYear >= sD || dayOfYear <= eD;
  }
};

/**
 * Calculates a person's Frequency based on the sum of all their visit durations.
 */
export const calculatePersonFrequency = (visits: Visit[]): Frequency => {
  let totalDays = 0;
  visits.forEach(v => {
    const start = new Date(v.startDate);
    const end = new Date(v.endDate);
    const diff = Math.max(0, end.getTime() - start.getTime());
    totalDays += diff / (1000 * 60 * 60 * 24);
  });

  const totalWeeks = totalDays / 7;

  if (totalWeeks > 50) return Frequency.ALWAYS;
  if (totalWeeks >= 26) return Frequency.OFTEN;
  if (totalWeeks >= 8) return Frequency.SOMETIMES;
  if (totalWeeks >= 2) return Frequency.OCCASIONALLY;
  return Frequency.RARELY;
};

export const formatDate = (isoString: string) => {
  if (!isoString) return '...';
  return new Date(isoString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

export const getMonthNameFromDay = (day: number) => {
  const date = new Date(2023, 0); // Use non-leap year
  date.setDate(day);
  return date.toLocaleDateString('en-US', { month: 'short' });
};
