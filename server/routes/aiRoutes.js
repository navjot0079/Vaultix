import express from 'express';
import { generateInsights, askQuestion } from '../controllers/aiController.js';
import auth from '../middleware/auth.js';

const router = express.Router();
router.use(auth);

router.get('/', generateInsights);
router.post('/ask', askQuestion);

export default router;
