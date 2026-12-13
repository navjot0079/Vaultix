import { motion } from 'framer-motion';
import { HiSun, HiMoon } from 'react-icons/hi2';
import { useTheme } from '../../context/useTheme.js';

const ThemeToggle = ({ size = 'md' }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={toggleTheme}
      className={`
        ${sizes[size]} rounded-xl flex items-center justify-center
        transition-all duration-300 cursor-pointer relative overflow-hidden
      `}
      style={{
        background: isDark
          ? 'linear-gradient(135deg, #1f221f, #2b2e2a)'
          : 'linear-gradient(135deg, #edf4dc, #dcedb6)',
        boxShadow: isDark
          ? '0 0 20px rgba(197, 243, 107, 0.12)'
          : '0 0 20px rgba(143, 185, 56, 0.16)',
      }}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <motion.div
        initial={false}
        animate={{
          rotate: isDark ? 0 : 180,
          scale: 1,
        }}
        transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {isDark ? (
          <HiMoon className={`${iconSizes[size]} text-accent-400`} />
        ) : (
          <HiSun className={`${iconSizes[size]} text-warning-600`} />
        )}
      </motion.div>
    </motion.button>
  );
};

export default ThemeToggle;
