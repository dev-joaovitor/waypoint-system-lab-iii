import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './database/pool.js'
import waypointRouter from './routes/waypoints.js'
import pathRouter from './routes/paths.js'
import databaseRouter from './routes/database.js'

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({ status: 'OK', database: 'Connected' });
  } catch (err) {
    res.status(500).json({ status: 'Error', message: err.message });
  }
});

app.use('/api/waypoints', waypointRouter);
app.use('/api/paths', pathRouter);
app.use('/api/database', databaseRouter);

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
