export type TaskStatus = 'assigned' | 'in_progress' | 'completed' | 'rejected';

export type TaskType = 'planting' | 'maintenance';

export interface SyncPullResponse {
  changes: {
    tasks: {
      created: RawTaskRecord[];
      updated: RawTaskRecord[];
      deleted: string[];
    };
    task_confirmations: {
      created: RawConfirmationRecord[];
      updated: RawConfirmationRecord[];
      deleted: string[];
    };
  };
  timestamp: number;
}

export interface RawTaskRecord {
  id: string;
  server_id: number;
  title: string;
  description: string;
  status: TaskStatus;
  task_type: TaskType;
  due_date: number;
  location_name: string;
  latitude: number | null;
  longitude: number | null;
  is_synced: boolean;
  last_modified: number;
  created_at: number;
  updated_at: number;
}

export interface RawConfirmationRecord {
  id: string;
  task_id: string;
  tree_species_name: string;
  trees_planted_count: number;
  remarks: string | null;
  latitude: number | null;
  longitude: number | null;
  is_synced: boolean;
  created_at: number;
  updated_at: number;
}

export interface ConfirmTaskInput {
  treeSpeciesName: string;
  treesPlantedCount: number;
  remarks: string;
  latitude: number | null;
  longitude: number | null;
}
