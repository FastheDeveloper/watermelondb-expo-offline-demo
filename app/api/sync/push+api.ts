/**
 * POST /api/sync/push
 *
 * WatermelonDB push endpoint — receives local changes from the client
 * and applies them to the server state.
 *
 * Body: { changes: { [table]: { created, updated, deleted } }, last_pulled_at }
 *
 * In production, this would:
 *   1. Open a SERIALIZABLE transaction
 *   2. For each updated record, check if server modified it after last_pulled_at
 *   3. If conflict → return 409, client re-pulls and retries
 *   4. If clean → apply INSERT/UPDATE/soft-DELETE, return 200
 */

import { applyTaskUpdate, addConfirmation } from '../../../src/services/serverStore';

interface PushBody {
  changes: Record<
    string,
    {
      created: Record<string, unknown>[];
      updated: Record<string, unknown>[];
      deleted: string[];
    }
  >;
  last_pulled_at: number;
}

export async function POST(request: Request): Promise<Response> {
  let body: PushBody;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { changes } = body;

  // Process task updates
  if (changes.tasks) {
    for (const updated of changes.tasks.updated) {
      applyTaskUpdate(updated as any);
    }
  }

  // Process new confirmations
  if (changes.task_confirmations) {
    for (const created of changes.task_confirmations.created) {
      addConfirmation(created as any);
    }
  }

  return Response.json({ ok: true });
}
