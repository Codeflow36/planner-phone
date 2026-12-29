// Hours from the time log.
import { addDays, toKey } from '../dates.js';

const minutesOf = (l) => Math.max(0, Math.round((new Date(l.end) - new Date(l.start)) / 60000));

export function weekTime(d, week) {
  const days = [0, 0, 0, 0, 0, 0, 0];
  const byProject = new Map();
  d.timeLogs.forEach((l) => {
    const i = [0, 1, 2, 3, 4, 5, 6].findIndex((n) => addDays(week, n) === toKey(new Date(l.start)));
    if (i < 0) return;
    const task = l.taskId && d.tasks.find((t) => t.id === l.taskId);
    const project = (task ? task.categoryId : l.categoryId) || null;
    days[i] += minutesOf(l);
    byProject.set(project, (byProject.get(project) || 0) + minutesOf(l));
  });
  return { days, total: days.reduce((a, b) => a + b, 0), projects: [...byProject].map(([id, min]) => ({ id, min })).sort((a, b) => b.min - a.min) };
}
export const hours = (min) => `${Math.floor(Math.round(min) / 60)}h ${Math.round(min) % 60}m`;
