import express from 'express';
import {
  getExpenses,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
  duplicateExpense,
} from '../controllers/expenseController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.use(auth);

router.route('/').get(getExpenses).post(createExpense);
router.route('/:id').get(getExpense).put(updateExpense).delete(deleteExpense);
router.post('/:id/duplicate', duplicateExpense);

export default router;
