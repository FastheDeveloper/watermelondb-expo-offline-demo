import { useCallback } from 'react';
import { database } from '../database';
import Task from '../database/models/Task';
import TaskConfirmation from '../database/models/TaskConfirmation';
import type { ConfirmTaskInput } from '../types';

/**
 * Provides write operations for tasks.
 *
 * All writes go to the local WatermelonDB first. Records are created
 * with is_synced: false, then marked as synced after the next
 * successful push to the server.
 *
 * This is the core offline-first pattern: write locally, sync later.
 */
export const useTaskActions = () => {
  const confirmTask = useCallback(
    async (taskId: string, input: ConfirmTaskInput): Promise<void> => {
      await database.write(async () => {
        const tasksCollection = database.get<Task>('tasks');
        const confirmationsCollection = database.get<TaskConfirmation>('task_confirmations');

        // Find the task
        const task = await tasksCollection.find(taskId);

        // Create the confirmation record — written to SQLite immediately
        await confirmationsCollection.create((record) => {
          record.task.set(task);
          record.treeSpeciesName = input.treeSpeciesName;
          record.treesPlantedCount = input.treesPlantedCount;
          record.remarks = input.remarks || null;
          record.latitude = input.latitude;
          record.longitude = input.longitude;
          record.isSynced = false; // Will be synced on next push
        });

        // Update the task status locally
        await task.update((record) => {
          record.status = 'completed';
          record.isSynced = false;
        });
      });
    },
    [],
  );

  const acceptTask = useCallback(async (taskId: string): Promise<void> => {
    await database.write(async () => {
      const task = await database.get<Task>('tasks').find(taskId);
      await task.update((record) => {
        record.status = 'in_progress';
        record.isSynced = false;
      });
    });
  }, []);

  return { confirmTask, acceptTask };
};
