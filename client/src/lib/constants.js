export const SEVERITIES = ['Critical', 'High', 'Medium', 'Low', 'Trivial'];
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
export const PROGRESS_STAGES = [
  'Not Started',
  'In Development',
  'In Code Review',
  'In QA',
  'Ready for Release',
  'Live',
];

export const DATE_RANGES = [
  { value: 'thisWeek', label: 'This Week' },
  { value: 'last2Weeks', label: 'Last 2 Weeks' },
  { value: 'thisMonth', label: 'This Month' },
  { value: 'allTime', label: 'All Time' },
];

export const severityMeta = {
  Critical: { color: '#ff667a', tone: 'critical' },
  High: { color: '#ff9f43', tone: 'high' },
  Medium: { color: '#ffd166', tone: 'medium' },
  Low: { color: '#7bd389', tone: 'low' },
  Trivial: { color: '#93a4b8', tone: 'trivial' },
};

export const progressMeta = {
  'Not Started': { color: '#7f8ca4', tone: 'muted' },
  'In Development': { color: '#53d6ff', tone: 'active' },
  'In Code Review': { color: '#a3b3ff', tone: 'review' },
  'In QA': { color: '#ffd166', tone: 'qa' },
  'Ready for Release': { color: '#9ee4c2', tone: 'ready' },
  Live: { color: '#6ee7b7', tone: 'live' },
};

export const defaultBugFormValues = {
  title: '',
  severity: 'Medium',
  progress: 'Not Started',
  reporterName: '',
  estimatedFixHours: '',
  dateReported: '',
};
