import { Model } from '@nozbe/watermelondb';
import {
  field,
  text,
  date,
  readonly,
  children,
  writer,
} from '@nozbe/watermelondb/decorators';
import type { Associations } from '@nozbe/watermelondb/Model';

export default class Task extends Model {
  static table = 'tasks';

  static associations: Associations = {
    task_confirmations: { type: 'has_many' as const, foreignKey: 'task_id' },
  };

  @field('server_id') serverId!: number;
  @text('title') title!: string;
  @text('description') description!: string;
  @text('status') status!: string;
  @text('task_type') taskType!: string;
  @date('due_date') dueDate!: Date;
  @text('location_name') locationName!: string;
  @field('latitude') latitude!: number | null;
  @field('longitude') longitude!: number | null;
  @field('is_synced') isSynced!: boolean;
  @field('last_modified') lastModified!: number;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @children('task_confirmations') confirmations!: any;

  @writer async markAsSynced(): Promise<void> {
    await this.update((record) => {
      record.isSynced = true;
    });
  }

  @writer async updateStatus(newStatus: string): Promise<void> {
    await this.update((record) => {
      record.status = newStatus;
      record.isSynced = false;
    });
  }
}
