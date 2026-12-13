import express from 'express';
import { getDashboardStats } from '../controllers/dashboardController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.use(auth);
router.get('/stats', getDashboardStats);

export default router;
