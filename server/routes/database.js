import { Router } from "express";
import pool from "../database/pool.js";

const router = Router();

router.delete('/', async function(req, res) {
  try {
    pool.query('DELETE FROM paths');
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete path' });
  }
});

export default router;
