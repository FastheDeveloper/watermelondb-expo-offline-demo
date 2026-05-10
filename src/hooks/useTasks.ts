import { useEffect, useState } from 'react';
import { Q } from '@nozbe/watermelondb';
import { database } from '../database';
import type Task from '../database/models/Task';

/**
 * Observable hook for querying tasks from WatermelonDB.
 *
 * Unlike TanStack Query (which caches API responses), this subscribes
 * to the local SQLite database. When a record changes — even offline —
 * the UI re-renders automatically. No manual refetch needed.
 */
export const useTasks = (statusFilter: string = 'all'): {
  tasks: Task[];
  isLoading: boolean;
} => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const tasksCollection = database.get<Task>('tasks');

    // Build the query — SQLite handles filtering, not JavaScript
    const query =
      statusFilter === 'all'
        ? tasksCollection.query()
        : tasksCollection.query(Q.where('status', statusFilter));

    // Subscribe to live updates — this is WatermelonDB's killer feature.
    // Any write to the tasks table (local or from sync) triggers a re-query.
    const subscription = query.observe().subscribe((results) => {
      setTasks(results);
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [statusFilter]);

  return { tasks, isLoading };
};

/**
 * Observe a single task by its WatermelonDB ID.
 */
export const useTask = (id: string): {
  task: Task | null;
  isLoading: boolean;
} => {
  const [task, setTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setIsLoading(false);
      return;
    }

    const tasksCollection = database.get<Task>('tasks');

    const subscription = tasksCollection
      .findAndObserve(id)
      .subscribe({
        next: (record) => {
          setTask(record);
          setIsLoading(false);
        },
        error: (err) => {
          console.error('useTask observe error:', err);
          setIsLoading(false);
        },
      });

    return () => subscription.unsubscribe();
  }, [id]);

  return { task, isLoading };
};
