/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
export const shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const up = (pgm) => {
  // Table 1: Paths (Metadata)
  pgm.createTable('paths', {
    id: 'id',
    name: { type: 'varchar(100)', notNull: true },
    description: { type: 'text' },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  });

  // Table 2: Waypoints (Math/LERP Constraints)
  pgm.createTable('waypoints', {
    id: 'id',
    path_id: {
      type: 'integer',
      notNull: true,
      references: '"paths"',
      onDelete: 'CASCADE',
    },
    x: { type: 'float', notNull: true },
    y: { type: 'float', notNull: true },
    duration_ms: { type: 'integer', notNull: true, default: 1000 },
    sort_order: { type: 'integer', notNull: true },
  });

  // Ensure unique order per path to prevent logic conflicts
  pgm.addConstraint('waypoints', 'unique_path_order', {
    unique: ['path_id', 'sort_order'],
  });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {};
