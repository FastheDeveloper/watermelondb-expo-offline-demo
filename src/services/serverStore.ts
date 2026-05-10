/**
 * In-memory server-side data store.
 *
 * In production you'd replace this with Postgres/MongoDB queries.
 * This module is imported by the Expo API routes (app/api/sync/)
 * to simulate a persistent backend without external infrastructure.
 *
 * NOTE: In-memory state resets when the dev server restarts.
 * That's fine for a demo — in production, your database is the state.
 */

import type { RawTaskRecord, RawConfirmationRecord } from '../types';

// ─── Seed Data ───────────────────────────────────────────────

function generateSeedTasks(): RawTaskRecord[] {
  const now = Date.now();
  const day = 1000 * 60 * 60 * 24;

  return [
    {
      id: 'server-task-001',
      server_id: 1,
      title: 'Plant Oak trees — Zone A, Plot 12',
      description:
        'Plant 50 English Oak saplings in the designated area. Spacing: 3m apart.',
      status: 'assigned',
      task_type: 'planting',
      due_date: now + 7 * day,
      location_name: 'Greenfield Reserve, Zone A',
      latitude: 6.5244,
      longitude: 3.3792,
      is_synced: true,
      last_modified: now,
      created_at: now - 2 * day,
      updated_at: now,
    },
    {
      id: 'server-task-002',
      server_id: 2,
      title: 'Plant Mahogany — Zone B, Plot 7',
      description:
        'Plant 30 Mahogany seedlings along the east boundary. Follow the marked line.',
      status: 'in_progress',
      task_type: 'planting',
      due_date: now + 3 * day,
      location_name: 'Riverside Park, Zone B',
      latitude: 6.4541,
      longitude: 3.4082,
      is_synced: true,
      last_modified: now,
      created_at: now - 5 * day,
      updated_at: now - 1 * day,
    },
    {
      id: 'server-task-003',
      server_id: 3,
      title: 'Maintain irrigation — Zone C',
      description:
        'Check drip irrigation lines on all plots in Zone C. Replace damaged emitters.',
      status: 'assigned',
      task_type: 'maintenance',
      due_date: now + 14 * day,
      location_name: 'Hillside Nursery, Zone C',
      latitude: 6.6018,
      longitude: 3.3515,
      is_synced: true,
      last_modified: now,
      created_at: now - 1 * day,
      updated_at: now,
    },
    {
      id: 'server-task-004',
      server_id: 4,
      title: 'Plant Teak — Zone A, Plot 3',
      description:
        'Plant 25 Teak saplings. Soil has been pre-prepared. Water immediately after planting.',
      status: 'assigned',
      task_type: 'planting',
      due_date: now + 5 * day,
      location_name: 'Greenfield Reserve, Zone A',
      latitude: 6.528,
      longitude: 3.375,
      is_synced: true,
      last_modified: now,
      created_at: now - 3 * day,
      updated_at: now,
    },
    {
      id: 'server-task-005',
      server_id: 5,
      title: 'Plant Eucalyptus — Zone D, Plot 1',
      description:
        'Plant 40 Eucalyptus along the boundary fence. Maintain 2.5m spacing.',
      status: 'completed',
      task_type: 'planting',
      due_date: now - 2 * day,
      location_name: 'Lakeside Gardens, Zone D',
      latitude: 6.4315,
      longitude: 3.42,
      is_synced: true,
      last_modified: now - 2 * day,
      created_at: now - 10 * day,
      updated_at: now - 2 * day,
    },
  ];
}

// ─── Server State ────────────────────────────────────────────

export let serverTasks: RawTaskRecord[] = generateSeedTasks();
export let serverConfirmations: RawConfirmationRecord[] = [];

// ─── Mutations ───────────────────────────────────────────────

export function applyTaskUpdate(updated: Partial<RawTaskRecord> & { id: string }): void {
  const idx = serverTasks.findIndex((t) => t.id === updated.id);
  if (idx !== -1) {
    serverTasks[idx] = {
      ...serverTasks[idx],
      ...updated,
      last_modified: Date.now(),
    };
  }
}

export function addConfirmation(record: RawConfirmationRecord): void {
  serverConfirmations.push({ ...record, is_synced: true });
}
