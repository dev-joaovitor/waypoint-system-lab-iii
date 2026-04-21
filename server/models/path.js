import pool from '../database/pool.js';

export default {
  async getAll() {
    const { rows } = await pool.query('SELECT * FROM paths ORDER BY created_at DESC');
    return rows;
  },

  async create(name, description) {
    const query = 'INSERT INTO paths (name, description) VALUES ($1, $2) RETURNING *';
    const { rows } = await pool.query(query, [name, description]);
    return rows[0];
  },

  async delete(id) {
    await pool.query('DELETE FROM paths WHERE id = $1', [id]);
  }
};
