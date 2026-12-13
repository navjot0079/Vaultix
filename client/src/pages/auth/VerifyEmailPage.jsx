import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import api from '../../services/api.js';
import { staggerContainer, staggerItem } from '../../animations/pageTransitions.js';

const VerifyEmailPage = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('loading'); // loading, success, error

  useEffect(() => {
    const verify = async () => {
      try {
        await api.get(`/auth/verify/${token}`);
        setStatus('success');
      } catch {
        setStatus('error');
      }
    };
    if (token) verify();
  }, [token]);

  return (
    <motion.div variants={staggerContainer} initial="initial" animate="animate">
      <motion.div variants={staggerItem} className="glass-card p-8 text-center">
        {status === 'loading' && (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full border-4 border-primary-500/30 border-t-primary-500 animate-spin" />
            <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
              Verifying your email...
            </p>
          </div>
        )}

        {status === 'success' && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 10 }}
            className="space-y-4"
          >
            <div className="text-6xl">✅</div>
            <h2 className="text-2xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>
              Email Verified!
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Your email has been verified. You can now use all Vaultix features.
            </p>
            <Link
              to="/dashboard"
              className="inline-block mt-4 px-6 py-3 rounded-xl bg-primary-500 text-dark-950 font-semibold text-sm shadow-lg shadow-primary-500/20 hover:shadow-xl transition-all"
            >
              Go to Dashboard →
            </Link>
          </motion.div>
        )}

        {status === 'error' && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 10 }}
            className="space-y-4"
          >
            <div className="text-6xl">❌</div>
            <h2 className="text-2xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>
              Verification Failed
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              The verification link is invalid or has expired.
            </p>
            <Link
              to="/login"
              className="inline-block mt-4 px-6 py-3 rounded-xl bg-primary-500 text-dark-950 font-semibold text-sm shadow-lg shadow-primary-500/20 hover:shadow-xl transition-all"
            >
              Back to Login
            </Link>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default VerifyEmailPage;
