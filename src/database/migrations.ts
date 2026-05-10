import { schemaMigrations } from '@nozbe/watermelondb/Schema/migrations';

export default schemaMigrations({
  migrations: [
    // When you need to add columns or tables in a future version:
    //
    // {
    //   toVersion: 2,
    //   steps: [
    //     addColumns({
    //       table: 'tasks',
    //       columns: [
    //         { name: 'priority', type: 'string', isOptional: true },
    //       ],
    //     }),
    //   ],
    // },
  ],
});
