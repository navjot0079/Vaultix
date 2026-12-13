import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm, useWatch } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { HiOutlineUser, HiOutlineEnvelope, HiOutlineLockClosed } from 'react-icons/hi2';
import { registerUser, clearError } from '../../redux/slices/authSlice.js';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import { staggerContainer, staggerItem } from '../../animations/pageTransitions.js';

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm();

  const password = useWatch({ control, name: 'password', defaultValue: '' });

  // Password strength
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: '', color: '' };
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 10) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    const levels = [
      { label: '', color: '' },
      { label: 'Weak', color: '#ef4444' },
      { label: 'Fair', color: '#f97316' },
      { label: 'Good', color: '#eab308' },
      { label: 'Strong', color: '#22c55e' },
      { label: 'Excellent', color: '#10b981' },
    ];
    return { score, ...levels[score] };
  };

  const strength = getPasswordStrength(password);

  const onSubmit = async (data) => {
    dispatch(clearError());
    const result = await dispatch(
      registerUser({ name: data.name, email: data.email, password: data.password })
    );
    if (registerUser.fulfilled.match(result)) {
      toast.success('Account created! Check your email to verify. ✉️');
      navigate('/dashboard');
    } else {
      toast.error(result.payload || 'Registration failed');
    }
  };

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
    >
      {/* Logo */}
      <motion.div variants={staggerItem} className="text-center mb-8">
        <div className="w-16 h-16 rounded-2xl bg-primary-500 text-dark-950 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-500/20">
          <span className="text-dark-950 font-bold text-2xl font-display">V</span>
        </div>
        <h1 className="text-3xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>
          Create account
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Start tracking your finances with Vaultix
        </p>
      </motion.div>

      {/* Form */}
      <motion.div variants={staggerItem} className="glass-card p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="Full Name"
            icon={HiOutlineUser}
            placeholder="John Doe"
            error={errors.name?.message}
            {...register('name', {
              required: 'Name is required',
              maxLength: { value: 50, message: 'Name is too long' },
            })}
          />

          <Input
            label="Email Address"
            type="email"
            icon={HiOutlineEnvelope}
            placeholder="name@example.com"
            error={errors.email?.message}
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^\S+@\S+\.\S+$/,
                message: 'Enter a valid email',
              },
            })}
          />

          <div>
            <Input
              label="Password"
              type="password"
              icon={HiOutlineLockClosed}
              placeholder="Create a strong password"
              error={errors.password?.message}
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 6,
                  message: 'Password must be at least 6 characters',
                },
                pattern: {
                  value: /\d/,
                  message: 'Password must contain at least one number',
                },
              })}
            />
            {/* Password Strength */}
            {password && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-2"
              >
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <motion.div
                      key={level}
                      className="h-1 flex-1 rounded-full"
                      initial={{ scaleX: 0 }}
                      animate={{
                        scaleX: level <= strength.score ? 1 : 1,
                        backgroundColor:
                          level <= strength.score ? strength.color : 'var(--bg-tertiary)',
                      }}
                      style={{ transformOrigin: 'left' }}
                      transition={{ duration: 0.3, delay: level * 0.05 }}
                    />
                  ))}
                </div>
                <p className="text-xs font-medium" style={{ color: strength.color }}>
                  {strength.label}
                </p>
              </motion.div>
            )}
          </div>

          <Input
            label="Confirm Password"
            type="password"
            icon={HiOutlineLockClosed}
            placeholder="Confirm your password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (val) => val === password || 'Passwords do not match',
            })}
          />

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-xl bg-danger-500/10 border border-danger-500/20"
            >
              <p className="text-sm text-danger-500 font-medium">{error}</p>
            </motion.div>
          )}

          {/* Terms */}
          <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
            By creating an account, you agree to our{' '}
            <span className="text-primary-700 cursor-pointer">Terms of Service</span> and{' '}
            <span className="text-primary-700 cursor-pointer">Privacy Policy</span>.
          </p>

          <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
            Create Account
          </Button>
        </form>
      </motion.div>

      {/* Login Link */}
      <motion.p
        variants={staggerItem}
        className="text-center mt-6 text-sm"
        style={{ color: 'var(--text-secondary)' }}
      >
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-primary-700 hover:text-primary-800 transition-colors"
        >
          Sign in
        </Link>
      </motion.p>
    </motion.div>
  );
};

export default RegisterPage;
