import './polyfills';

import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';

import { schema } from './schema';
import migrations from './migrations';
import Task from './models/Task';
import TaskConfirmation from './models/TaskConfirmation';

const adapter = new SQLiteAdapter({
  schema,
  migrations,
  jsi: true,
  onSetUpError: (error) => {
    // In production: report to crash analytics, attempt reset, show recovery UI.
    // For this demo we log and let it crash visibly.
    console.error('WatermelonDB setup failed:', error);
  },
});

export const database = new Database({
  adapter,
  modelClasses: [Task, TaskConfirmation],
});
