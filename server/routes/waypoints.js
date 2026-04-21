import { Router } from 'express';

import * as waypointController from '../controllers/waypoint.js';

const router = Router();

router.get('/:pathId', waypointController.getWaypoints);
router.post('/', waypointController.createWaypoint);
router.put('/:id', waypointController.updateWaypoint);
router.delete('/:id', waypointController.deleteWaypoint);

router.get('/:pathId/position', waypointController.calculatePosition);

export default router;
