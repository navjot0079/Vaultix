import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/slices/authSlice.js';
import ThemeToggle from './ui/ThemeToggle.jsx';
import {
  HiOutlineHome,
  HiOutlineBanknotes,
  HiOutlineArrowTrendingUp,
  HiOutlineChartPie,
  HiOutlineCalendar,
  HiOutlineCalculator,
  HiOutlineFlag,
  HiOutlineCpuChip,
  HiOutlineCog6Tooth,
  HiOutlineArrowRightOnRectangle,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineShieldCheck,
} from 'react-icons/hi2';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: HiOutlineHome },
  { path: '/expenses', label: 'Expenses', icon: HiOutlineBanknotes },
  { path: '/income', label: 'Income', icon: HiOutlineArrowTrendingUp },
  { path: '/budget', label: 'Budget', icon: HiOutlineCalculator },
  { path: '/savings', label: 'Savings Goals', icon: HiOutlineFlag },
  { path: '/analytics', label: 'Analytics', icon: HiOutlineChartPie },
  { path: '/calendar', label: 'Calendar', icon: HiOutlineCalendar },
  { path: '/ai-insights', label: 'AI Insights', icon: HiOutlineCpuChip },
  { path: '/settings', label: 'Settings', icon: HiOutlineCog6Tooth },
];

const Sidebar = ({ isOpen, onToggle, isMobile = false }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: isOpen ? 260 : 72 }}
      transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="h-screen sticky top-0 flex flex-col border-r overflow-hidden"
      style={{
        background: 'var(--sidebar-bg)',
        borderColor: 'var(--sidebar-border)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b" style={{ borderColor: 'var(--sidebar-border)' }}>
        <div className="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center flex-shrink-0">
          <span className="text-dark-950 font-bold text-lg">V</span>
        </div>
        {isOpen && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-display font-bold text-lg whitespace-nowrap"
            style={{ color: 'var(--text-primary)' }}
          >
            Vaultix
          </motion.span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2.5 rounded-xl
              transition-all duration-200 group relative
              ${isActive
                ? 'text-white'
                : 'hover:bg-[var(--bg-tertiary)]'
              }
            `}
            style={({ isActive }) => ({
              background: isActive ? '#C5F36B' : undefined,
              color: isActive ? '#101110' : 'var(--text-secondary)',
              boxShadow: isActive ? '0 4px 12px rgba(197,243,107,0.16)' : undefined,
            })}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {isOpen && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm font-medium whitespace-nowrap"
              >
                {item.label}
              </motion.span>
            )}
            {!isOpen && (
              <div className="absolute left-full ml-2 px-2 py-1 rounded-lg text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50"
                style={{ background: 'var(--bg-card)', color: 'var(--text-primary)', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border-color)' }}>
                {item.label}
              </div>
            )}
          </NavLink>
        ))}

        {/* Admin Link */}
        {user?.role === 'admin' && (
          <NavLink
            to="/admin"
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2.5 rounded-xl
              transition-all duration-200
              ${isActive ? 'text-white' : 'hover:bg-[var(--bg-tertiary)]'}
            `}
            style={({ isActive }) => ({
              background: isActive ? 'linear-gradient(135deg, #f43f5e, #e11d48)' : undefined,
              color: isActive ? '#fff' : 'var(--text-secondary)',
            })}
          >
            <HiOutlineShieldCheck className="w-5 h-5 flex-shrink-0" />
            {isOpen && <span className="text-sm font-medium">Admin Panel</span>}
          </NavLink>
        )}
      </nav>

      {/* Bottom Section */}
      <div className="p-3 border-t space-y-2" style={{ borderColor: 'var(--sidebar-border)' }}>
        {/* Theme Toggle */}
        <div className={`flex items-center ${isOpen ? 'justify-between px-2' : 'justify-center'}`}>
          {isOpen && (
            <span className="text-xs font-medium" style={{ color: 'var(--text-tertiary)' }}>
              Theme
            </span>
          )}
          <ThemeToggle size="sm" />
        </div>

        {/* User Info */}
        {isOpen && user && (
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl" style={{ background: 'var(--bg-secondary)' }}>
            <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center flex-shrink-0">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full rounded-lg object-cover" />
              ) : (
                <span className="text-dark-950 text-sm font-bold">{user.name?.[0]?.toUpperCase()}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{user.name}</p>
              <p className="text-xs truncate" style={{ color: 'var(--text-tertiary)' }}>{user.email}</p>
            </div>
          </div>
        )}

        {/* Logout */}
        <button
          onClick={handleLogout}
          className={`
            flex items-center gap-3 w-full px-3 py-2.5 rounded-xl
            transition-all duration-200 cursor-pointer
            hover:bg-danger-500/10 hover:text-danger-500
          `}
          style={{ color: 'var(--text-secondary)' }}
        >
          <HiOutlineArrowRightOnRectangle className="w-5 h-5 flex-shrink-0" />
          {isOpen && <span className="text-sm font-medium">Logout</span>}
        </button>

        {/* Toggle Button (desktop only) */}
        {!isMobile && (
          <button
            onClick={onToggle}
            className="flex items-center justify-center w-full py-2 rounded-xl transition-all duration-200 cursor-pointer hover:bg-[var(--bg-tertiary)]"
            style={{ color: 'var(--text-tertiary)' }}
          >
            {isOpen ? (
              <HiOutlineChevronLeft className="w-5 h-5" />
            ) : (
              <HiOutlineChevronRight className="w-5 h-5" />
            )}
          </button>
        )}
      </div>
    </motion.aside>
  );
};

export default Sidebar;
