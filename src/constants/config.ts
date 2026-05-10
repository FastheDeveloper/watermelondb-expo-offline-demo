// Sync configuration
export const SYNC_INTERVAL_MS = 1000 * 60 * 5; // 5 minutes
export const MAX_SYNC_RETRIES = 3;

// API base URL — Expo API routes in dev, or your production server
// In production, set EXPO_PUBLIC_API_URL in your .env
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8081';

// Task statuses for filtering
export const TASK_STATUSES = [
  { label: 'All', value: 'all' },
  { label: 'Assigned', value: 'assigned' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
] as const;

export const STATUS_COLORS: Record<string, string> = {
  assigned: '#3B82F6',
  in_progress: '#F59E0B',
  completed: '#10B981',
  rejected: '#EF4444',
};
