import express from 'express';
import {
  getProfile,
  updateProfile,
  changePassword,
  uploadAvatar,
  deleteAccount,
} from '../controllers/profileController.js';
import { changePasswordValidator } from '../validators/authValidator.js';
import validate from '../middleware/validate.js';
import auth from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.use(auth); // All profile routes require auth

router.get('/', getProfile);
router.put('/', updateProfile);
router.put('/change-password', changePasswordValidator, validate, changePassword);
router.post('/upload-avatar', upload.single('avatar'), uploadAvatar);
router.delete('/delete-account', deleteAccount);

export default router;
