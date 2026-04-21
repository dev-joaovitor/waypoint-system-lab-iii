import { Router } from 'express';
import * as pathController from '../controllers/path.js';

const router = Router();

router.get('/', pathController.getPaths);
router.post('/', pathController.createPath);
router.delete('/:id', pathController.deletePath);

export default router;
