import waypointModel from '../models/waypoint.js';
import { getGlobalPosition } from '../services/math.js';

export const getWaypoints = async (req, res) => {
  try {
    const waypoints = await waypointModel.findAllByPath(req.params.pathId);
    res.json({ waypoints });
  } catch (err) {
    res.status(500).json({ error: 'Database failure' });
  }
};

export const updateWaypoint = async (req, res) => {
  try {
    const updated = await waypointModel.update(req.params.id, req.body);
    res.json({ updated });
  } catch (err) {
    res.status(500).json({ error: 'Update failed' });
  }
};

export const deleteWaypoint = async (req, res) => {
  try {
    await waypointModel.delete(req.params.id);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Delete failed' });
  }
};

export const createWaypoint = async (req, res) => {
  try {
    const created = await waypointModel.create(req.body);
    res.status(201).json({ created });
  } catch (err) {
    res.status(500).json({ error: 'Creation failed' });
  }
};

export const calculatePosition = async (req, res) => {
  const { pathId } = req.params;
  const { timeMs } = req.query;

  try {
    const waypoints = await waypointModel.findAllByPath(pathId);

    if (!waypoints || waypoints.length < 2) {
      return res.status(400).json({ error: 'At least two waypoints are required for calculation.' });
    }

    const elapsed = parseFloat(timeMs) || 0;
    const position = getGlobalPosition(waypoints, elapsed);

    res.json({
      requestedTime: elapsed,
      coords: { x: position.x, y: position.y },
      currentSegment: position.segmentIndex ?? 'End'
    });
  } catch (err) {
    res.status(500).json({ error: 'Math processing failed' });
  }
};
