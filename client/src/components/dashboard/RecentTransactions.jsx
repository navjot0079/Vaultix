import { motion, AnimatePresence } from 'framer-motion';
import { getCategoryByValue, getIncomeSourceByValue } from '../../constants/categories.js';
import { formatCurrency, getRelativeTime } from '../../utils/formatters.js';
import { listItemVariants } from '../../animations/cardAnimations.js';

const RecentTransactions = ({ transactions = [], currency = 'INR' }) => {
  return (
    <div
      className="rounded-2xl p-6"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
      }}
    >
      <div className="flex items-center justify-between mb-5">
        <h3
          className="text-lg font-display font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          Recent Transactions
        </h3>
        <span
          className="text-xs font-medium px-2 py-1 rounded-lg"
          style={{ background: 'var(--bg-tertiary)', color: 'var(--text-tertiary)' }}
        >
          Last 10
        </span>
      </div>

      <div className="space-y-2">
        <AnimatePresence>
          {transactions.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-8"
            >
              <p className="text-4xl mb-2">📊</p>
              <p className="text-sm font-medium" style={{ color: 'var(--text-tertiary)' }}>
                No transactions yet
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
                Start by adding an expense or income
              </p>
            </motion.div>
          ) : (
            transactions.map((txn, index) => {
              const isExpense = txn.type === 'expense';
              const category = isExpense
                ? getCategoryByValue(txn.category)
                : getIncomeSourceByValue(txn.source || txn.category);
              const CategoryIcon = category.icon;

              return (
                <motion.div
                  key={txn._id || index}
                  variants={listItemVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-3 p-3 rounded-xl transition-colors hover:bg-[var(--bg-secondary)] cursor-default"
                >
                  {/* Category Icon */}
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: category.bg }}
                  >
                    <CategoryIcon className="w-5 h-5" style={{ color: category.color }} />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-sm font-semibold truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {txn.description || category.label}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                      {category.label} · {getRelativeTime(txn.date)}
                    </p>
                  </div>

                  {/* Amount */}
                  <p
                    className="text-sm font-bold flex-shrink-0"
                    style={{
                      color: isExpense ? '#ef4444' : '#22c55e',
                    }}
                  >
                    {isExpense ? '-' : '+'}
                    {formatCurrency(txn.amount, currency)}
                  </p>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default RecentTransactions;
