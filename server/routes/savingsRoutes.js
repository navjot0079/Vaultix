import express from 'express';
import { getGoals, createGoal, updateGoal, addToGoal, deleteGoal } from '../controllers/savingsController.js';
import auth from '../middleware/auth.js';

const router = express.Router();
router.use(auth);

router.route('/').get(getGoals).post(createGoal);
router.route('/:id').put(updateGoal).delete(deleteGoal);
router.post('/:id/contribute', addToGoal);

export default router;
