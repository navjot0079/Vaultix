import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { HiOutlineEnvelope } from 'react-icons/hi2';
import api from '../../services/api.js';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import { staggerContainer, staggerItem } from '../../animations/pageTransitions.js';

const ForgotPasswordPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await api.post('/auth/forgot-password', data);
      setSent(true);
      toast.success('Reset link sent to your email');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset email');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div variants={staggerContainer} initial="initial" animate="animate">
      <motion.div variants={staggerItem} className="text-center mb-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-warning-500 to-danger-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-warning-500/30">
          <span className="text-3xl">🔑</span>
        </div>
        <h1 className="text-3xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>
          {sent ? 'Check your email' : 'Forgot password?'}
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          {sent
            ? "We've sent a password reset link to your email"
            : "No worries! Enter your email and we'll send you a reset link"}
        </p>
      </motion.div>

      <motion.div variants={staggerItem} className="glass-card p-8">
        {sent ? (
          <div className="text-center space-y-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 10 }}
              className="text-6xl"
            >
              ✉️
            </motion.div>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Didn't receive the email? Check your spam folder or{' '}
              <button
                onClick={() => setSent(false)}
                className="text-primary-700 font-medium cursor-pointer"
              >
                try again
              </button>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              icon={HiOutlineEnvelope}
              placeholder="name@example.com"
              error={errors.email?.message}
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
              })}
            />
            <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
              Send Reset Link
            </Button>
          </form>
        )}
      </motion.div>

      <motion.p variants={staggerItem} className="text-center mt-6 text-sm" style={{ color: 'var(--text-secondary)' }}>
        <Link to="/login" className="font-semibold text-primary-700 hover:text-primary-800 transition-colors">
          ← Back to sign in
        </Link>
      </motion.p>
    </motion.div>
  );
};

export default ForgotPasswordPage;
