// Hooks for the Study plan screen.

import { useEffect, useMemo } from 'react';

import { addDays, mondayOf, type Day } from '@/lib/dates';
import { buildPlan, hasExtraTask, previewPlan } from './plan';
import { savePlan, type AppState, type PlanTask } from './store';

const NONE: PlanTask[] = [];

// Today's plan. It is made, and saved, the first time it is needed, so it
// stays the same for the rest of the day.
export function useTodayPlan(state: AppState, today: Day): PlanTask[] {
  const fresh = useMemo(() => (state.plans[today] ? null : buildPlan(state, today)), [state, today]);
  useEffect(() => {
    if (fresh) savePlan(today, fresh);
  }, [fresh, today]);
  return state.plans[today] ?? fresh ?? NONE;
}

// What is likely to be on each coming day of this week (Sunday is a rest
// day). Each day leaves out the topics planned for the days before it.
export function useWeekAhead(state: AppState, plan: PlanTask[], today: Day): Record<Day, PlanTask[]> {
  return useMemo(() => {
    const monday = mondayOf(today);
    const skip = new Set(plan.map((t) => t.topicId).filter((id): id is string => !!id));
    const byDay: Record<Day, PlanTask[]> = {};
    for (let i = 0; i < 6; i++) {
      const day = addDays(monday, i);
      if (day <= today) continue;
      byDay[day] = previewPlan(state, day, skip);
      for (const t of byDay[day]) if (t.topicId) skip.add(t.topicId);
    }
    return byDay;
  }, [state, plan, today]);
}

// Whether "I have more time today" has anything left to offer.
export function useHasMore(state: AppState, plan: PlanTask[], today: Day): boolean {
  return useMemo(() => hasExtraTask(state, plan, today), [state, plan, today]);
}
