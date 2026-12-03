export interface Metrics {
  tickets: number;
  new: number;
  inprogress: number;
  closed: number;
  high: number;
  medium: number;
  low: number;
  unassigned: number;
}

export const EMPTY_METRICS = {
  tickets: 0,
  new: 0,
  inprogress: 0,
  closed: 0,
  high: 0,
  medium: 0,
  low: 0,
  unassigned: 0,
} satisfies Metrics;
