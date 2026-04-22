import pool from '../database/pool.js';

export default {
  async findAllByPath(pathId) {
    const query = 'SELECT * FROM waypoints WHERE path_id = $1 ORDER BY sort_order ASC';
    const { rows } = await pool.query(query, [pathId]);
    return rows;
  },

  async create(data) {
    const { path_id, x, y, duration_ms, sort_order } = data;
    const query = `
      INSERT INTO waypoints (path_id, x, y, duration_ms, sort_order)
      VALUES ($1, $2, $3, $4, $5) RETURNING *`;
    const { rows } = await pool.query(query, [path_id, x, y, duration_ms, sort_order]);
    return rows[0];
  },

  async update(id, data) {
    const { x, y, duration_ms, sort_order } = data;
    const query = `
      UPDATE waypoints
      SET x = $1, y = $2, duration_ms = $3, sort_order = $4
      WHERE id = $5 RETURNING *`;
    const { rows } = await pool.query(query, [x, y, duration_ms, sort_order, id]);
    return rows[0];
  },

  async delete(id) {
    const findQuery = 'SELECT sort_order FROM waypoints WHERE id = $1';
    const { rows } = await pool.query(findQuery, [id]);
    const { sort_order: oldSortOrder } = rows[0];

    const deleteQuery = 'DELETE FROM waypoints WHERE id = $1';
    await pool.query(deleteQuery, [id]);

    const reorderQuery = 'UPDATE waypoints SET sort_order = sort_order - 1 WHERE sort_order > $1';
    await pool.query(reorderQuery, [oldSortOrder]);
  }
};
