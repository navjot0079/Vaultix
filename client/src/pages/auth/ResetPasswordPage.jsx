import { useForm, useWatch } from 'react-hook-form';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { HiOutlineLockClosed } from 'react-icons/hi2';
import api from '../../services/api.js';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import { staggerContainer, staggerItem } from '../../animations/pageTransitions.js';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, control, formState: { errors } } = useForm();
  const password = useWatch({ control, name: 'password', defaultValue: '' });

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { password: data.password });
      toast.success('Password reset successfully!');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed. Token may be expired.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div variants={staggerContainer} initial="initial" animate="animate">
      <motion.div variants={staggerItem} className="text-center mb-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-success-500 to-success-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-success-500/30">
          <span className="text-3xl">🔒</span>
        </div>
        <h1 className="text-3xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>
          Reset password
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Enter your new password below
        </p>
      </motion.div>

      <motion.div variants={staggerItem} className="glass-card p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="New Password"
            type="password"
            icon={HiOutlineLockClosed}
            placeholder="Enter new password"
            error={errors.password?.message}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 6, message: 'Must be at least 6 characters' },
              pattern: { value: /\d/, message: 'Must contain at least one number' },
            })}
          />
          <Input
            label="Confirm New Password"
            type="password"
            icon={HiOutlineLockClosed}
            placeholder="Confirm new password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', {
              required: 'Please confirm password',
              validate: (val) => val === password || 'Passwords do not match',
            })}
          />
          <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
            Reset Password
          </Button>
        </form>
      </motion.div>

      <motion.p variants={staggerItem} className="text-center mt-6 text-sm" style={{ color: 'var(--text-secondary)' }}>
        <Link to="/login" className="font-semibold text-primary-700 hover:text-primary-800 transition-colors">
          ← Back to sign in
        </Link>
      </motion.p>
    </motion.div>
  );
};

export default ResetPasswordPage;
