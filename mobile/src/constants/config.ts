export const API_BASE_URL = __DEV__
  ? 'http://localhost:3000'
  : 'https://api.shiftfill.com';

export const WS_URL = __DEV__
  ? 'ws://localhost:3000'
  : 'wss://api.shiftfill.com';

export const MAP_DEFAULT_REGION = {
  latitude: 40.7128,
  longitude: -74.006,
  latitudeDelta: 0.0922,
  longitudeDelta: 0.0421,
};

export const SHIFT_STATUS_LABELS: Record<string, string> = {
  open: 'Open',
  matched: 'Matched',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const URGENCY_COLORS: Record<string, string> = {
  low: '#22C55E',
  medium: '#F59E0B',
  high: '#F97316',
  critical: '#EF4444',
};
