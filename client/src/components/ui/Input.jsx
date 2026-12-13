import { forwardRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiEye, HiEyeSlash } from 'react-icons/hi2';

const Input = forwardRef(
  (
    {
      label,
      type = 'text',
      error,
      icon: Icon,
      className = '',
      containerClassName = '',
      ...props
    },
    ref
  ) => {
    const [focused, setFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';

    return (
      <div className={`relative ${containerClassName}`}>
        {label && (
          <label
            className="block text-sm font-medium mb-1.5 transition-colors"
            style={{ color: error ? '#ef4444' : 'var(--text-secondary)' }}
          >
            {label}
          </label>
        )}
        <div className="relative">
          {Icon && (
            <div
              className="absolute left-3 top-1/2 -translate-y-1/2 transition-colors duration-200"
              style={{
                color: focused ? '#8FB938' : error ? '#ef4444' : 'var(--text-tertiary)',
              }}
            >
              <Icon className="w-5 h-5" />
            </div>
          )}
          <input
            ref={ref}
            type={isPassword ? (showPassword ? 'text' : 'password') : type}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className={`
              w-full px-4 py-3 rounded-xl text-sm font-medium
              transition-all duration-200 outline-none
              border-2
              ${Icon ? 'pl-11' : ''}
              ${isPassword ? 'pr-11' : ''}
              ${className}
            `}
            style={{
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              borderColor: error
                ? '#ef4444'
                : focused
                ? '#8FB938'
                : 'var(--border-color)',
              boxShadow: focused
                ? '0 0 0 3px rgba(143,185,56,0.14)'
                : error
                ? '0 0 0 3px rgba(239,68,68,0.1)'
                : 'none',
            }}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
              style={{ color: 'var(--text-tertiary)' }}
              tabIndex={-1}
            >
              {showPassword ? (
                <HiEyeSlash className="w-5 h-5" />
              ) : (
                <HiEye className="w-5 h-5" />
              )}
            </button>
          )}
        </div>
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="text-xs mt-1.5 font-medium text-danger-500"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
