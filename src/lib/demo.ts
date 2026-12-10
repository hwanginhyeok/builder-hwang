import type { DemoItem, DemoState } from '../data/types';

export function demoCounts(items: DemoItem[]): Record<DemoState, number> {
  const counts: Record<DemoState, number> = {
    done: 0,
    partial: 0,
    notdone: 0,
    unknown: 0,
  };
  for (const item of items) counts[item.state] += 1;
  return counts;
}

export function demoSummaryText(items: DemoItem[]): string {
  const c = demoCounts(items);
  return `오늘 확인 ${c.done} · 일부 ${c.partial} · 안 됨 ${c.notdone} · 확인 못 함 ${c.unknown}`;
}
