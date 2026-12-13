import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector } from 'react-redux';
import {
  HiOutlineBars3,
  HiOutlineMagnifyingGlass,
  HiOutlineBell,
  HiOutlineUserCircle,
} from 'react-icons/hi2';
import { getGreeting } from '../utils/formatters.js';

const Header = ({ onMenuClick }) => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/expenses?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setSearchOpen(false);
    }
  };

  return (
    <header
      className="h-16 flex items-center justify-between px-4 md:px-6 border-b sticky top-0 z-30"
      style={{
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderColor: 'var(--border-color)',
      }}
    >
      {/* Left */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl transition-colors cursor-pointer hover:bg-[var(--bg-tertiary)]"
          style={{ color: 'var(--text-secondary)' }}
        >
          <HiOutlineBars3 className="w-6 h-6" />
        </button>

        <div className="hidden md:block">
          <h2 className="text-lg font-display font-bold" style={{ color: 'var(--text-primary)' }}>
            {getGreeting()}, {user?.name?.split(' ')[0]} 👋
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
            Here's your financial overview
          </p>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <AnimatePresence>
          {searchOpen ? (
            <motion.form
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              onSubmit={handleSearch}
              className="overflow-hidden"
            >
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onBlur={() => !searchQuery && setSearchOpen(false)}
                placeholder="Search transactions..."
                className="w-full px-4 py-2 rounded-xl text-sm outline-none"
                style={{
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-color)',
                }}
              />
            </motion.form>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSearchOpen(true)}
              className="p-2.5 rounded-xl transition-colors cursor-pointer hover:bg-[var(--bg-tertiary)]"
              style={{ color: 'var(--text-secondary)' }}
            >
              <HiOutlineMagnifyingGlass className="w-5 h-5" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Notifications */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="p-2.5 rounded-xl transition-colors cursor-pointer relative hover:bg-[var(--bg-tertiary)]"
          style={{ color: 'var(--text-secondary)' }}
        >
          <HiOutlineBell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger-500 ring-2"
            style={{ ringColor: 'var(--bg-primary)' }} />
        </motion.button>

        {/* Profile */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2 p-1.5 rounded-xl transition-colors cursor-pointer hover:bg-[var(--bg-tertiary)]"
        >
          <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center">
            {user?.avatar ? (
              <img src={user.avatar} alt={user?.name} className="w-full h-full rounded-lg object-cover" />
            ) : (
              <span className="text-dark-950 text-sm font-bold">
                {user?.name?.[0]?.toUpperCase() || <HiOutlineUserCircle className="w-5 h-5" />}
              </span>
            )}
          </div>
        </motion.button>
      </div>
    </header>
  );
};

export default Header;
