import { Model } from '@nozbe/watermelondb';
import {
  field,
  text,
  date,
  readonly,
  relation,
  writer,
} from '@nozbe/watermelondb/decorators';
import type { Associations } from '@nozbe/watermelondb/Model';

export default class TaskConfirmation extends Model {
  static table = 'task_confirmations';

  static associations: Associations = {
    tasks: { type: 'belongs_to' as const, key: 'task_id' },
  };

  @relation('tasks', 'task_id') task!: any;
  @text('tree_species_name') treeSpeciesName!: string;
  @field('trees_planted_count') treesPlantedCount!: number;
  @text('remarks') remarks!: string | null;
  @field('latitude') latitude!: number | null;
  @field('longitude') longitude!: number | null;
  @field('is_synced') isSynced!: boolean;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @writer async markAsSynced(): Promise<void> {
    await this.update((record) => {
      record.isSynced = true;
    });
  }
}
