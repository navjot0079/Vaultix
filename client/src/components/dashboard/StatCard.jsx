import { motion } from 'framer-motion';
import CountUpModule from 'react-countup';
const CountUp = CountUpModule.default || CountUpModule;
import { HiArrowTrendingUp, HiArrowTrendingDown } from 'react-icons/hi2';
import { cardHoverVariants } from '../../animations/cardAnimations.js';

const StatCard = ({
  title,
  value,
  prefix = '₹',
  suffix = '',
  icon: Icon,
  trend,
  trendValue,
  gradient,
  delay = 0,
}) => {
  const isPositive = trend === 'up';

  return (
    <motion.div
      variants={cardHoverVariants}
      initial="rest"
      whileHover="hover"
      whileTap="tap"
      className="glass-card p-5 cursor-default relative overflow-hidden"
    >
      {/* Background gradient accent */}
      <div
        className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"
        style={{ background: gradient }}
      />

      <div className="relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background: gradient,
              boxShadow: `0 4px 12px ${gradient}30`,
            }}
          >
            {Icon && <Icon className="w-5 h-5 text-white" />}
          </div>

          {trend && trendValue !== undefined && (
            <div
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold ${
                isPositive
                  ? 'bg-success-500/10 text-success-500'
                  : 'bg-danger-500/10 text-danger-500'
              }`}
            >
              {isPositive ? (
                <HiArrowTrendingUp className="w-3.5 h-3.5" />
              ) : (
                <HiArrowTrendingDown className="w-3.5 h-3.5" />
              )}
              {trendValue}%
            </div>
          )}
        </div>

        {/* Value */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay }}
        >
          <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-tertiary)' }}>
            {title}
          </p>
          <p className="text-2xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>
            {prefix}
            <CountUp
              end={value}
              duration={2}
              separator=","
              decimals={value % 1 !== 0 ? 2 : 0}
              delay={delay}
            />
            {suffix}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default StatCard;
