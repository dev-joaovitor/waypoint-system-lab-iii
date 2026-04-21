import pathModel from '../models/path.js';

export const getPaths = async (req, res) => {
  try {
    const paths = await pathModel.getAll();

    res.json({ paths });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch paths' });
  }
};

export const createPath = async (req, res) => {
  const { name, description } = req.body;
  try {
    const newPath = await pathModel.create(name, description);
    res.status(201).json({ newPath });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create path' });
  }
};

export const deletePath = async (req, res) => {
  try {
    await pathModel.delete(req.params.id);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete path' });
  }
};
