/**
 * GET /api/sync/pull?last_pulled_at=<timestamp>
 *
 * WatermelonDB pull endpoint — returns all records created, updated,
 * or deleted since the client's last pull timestamp.
 *
 * In production, this would query Postgres:
 *   SELECT * FROM tasks WHERE last_modified_at > $1
 *   wrapped in a SERIALIZABLE transaction for consistency.
 */

import {
  serverTasks,
  serverConfirmations,
} from '../../../src/services/serverStore';

export function GET(request: Request): Response {
  const url = new URL(request.url);
  const lastPulledAt = Number(url.searchParams.get('last_pulled_at') ?? '0');
  const isFirstPull = lastPulledAt === 0;

  // First pull: return everything
  if (isFirstPull) {
    return Response.json({
      changes: {
        tasks: {
          created: serverTasks,
          updated: [],
          deleted: [],
        },
        task_confirmations: {
          created: serverConfirmations,
          updated: [],
          deleted: [],
        },
      },
      timestamp: Date.now(),
    });
  }

  // Subsequent pulls: only records modified after lastPulledAt
  const modifiedTasks = serverTasks.filter((t) => t.last_modified > lastPulledAt);
  const newTasks = modifiedTasks.filter((t) => t.created_at > lastPulledAt);
  const updatedTasks = modifiedTasks.filter((t) => t.created_at <= lastPulledAt);

  return Response.json({
    changes: {
      tasks: {
        created: newTasks,
        updated: updatedTasks,
        deleted: [],
      },
      task_confirmations: {
        created: [],
        updated: [],
        deleted: [],
      },
    },
    timestamp: Date.now(),
  });
}
