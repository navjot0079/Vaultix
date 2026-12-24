import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  HiOutlineArrowRight,
  HiOutlineBars3,
  HiOutlineBanknotes,
  HiOutlineChartBar,
  HiOutlineCheck,
  HiOutlineCreditCard,
  HiOutlineShieldCheck,
  HiOutlineSparkles,
  HiOutlineXMark,
} from 'react-icons/hi2';

const features = [
  {
    icon: HiOutlineChartBar,
    title: 'Automated Expense Tracking',
    description: 'Transactions sync in seconds with merchant cleanup, split-receipt tagging, and instant search across every card and checking account.',
    label: 'Real-time Ledger',
    span: 'md:col-span-6 lg:col-span-7',
  },
  {
    icon: HiOutlineCreditCard,
    title: 'Smart Budgeting',
    description: 'Set flexible monthly category limits that roll over unused funds and alert you before you cross 85%.',
    label: 'Adaptive Caps',
    span: 'md:col-span-6 lg:col-span-5',
  },
  {
    icon: HiOutlineSparkles,
    title: 'Spending Analytics',
    description: 'Compare month-over-month velocity and spot category drift with crisp, filterable breakdowns.',
    label: '',
    span: 'md:col-span-2 lg:col-span-4',
  },
  {
    icon: HiOutlineBanknotes,
    title: 'Recurring Transactions',
    description: 'Detect subscriptions, track renewal dates, and catch silent price hikes before they bill.',
    label: '',
    span: 'md:col-span-2 lg:col-span-4',
  },
  {
    icon: HiOutlineShieldCheck,
    title: 'Financial Insights',
    description: 'Weekly cash-flow digests highlight savings opportunities and project your end-of-month surplus.',
    label: '',
    span: 'md:col-span-2 lg:col-span-4',
  },
];

const timeframeData = {
  '30d': { total: '$3,140.80', label: '6-month trailing outflow comparison' },
  '90d': { total: '$9,684.20', label: 'Quarterly cumulative outflow' },
  '1y': { total: '$38,412.60', label: 'Annualized spending velocity' },
};

const spendingBars = [
  ['Jul', '58%', 'bg-[#454942]'],
  ['Aug', '74%', 'bg-[#454942]'],
  ['Sep', '64%', 'bg-[#8FB938]'],
  ['Oct', '82%', 'bg-[#454942]'],
  ['Nov', '69%', 'bg-[#8FB938]'],
  ['Dec', '54%', 'bg-[#C5F36B]'],
];

const categoryDistribution = [
  ['Housing & Utilities', '$1,420.00 · 45%', '45%', 'bg-[#C5F36B]'],
  ['Dining & Groceries', '$785.20 · 25%', '25%', 'bg-[#8FB938]'],
  ['Travel & Transit', '$502.50 · 16%', '16%', 'bg-[#999D96]'],
  ['Software & Subscriptions', '$433.10 · 14%', '14%', 'bg-[#777D73]'],
];

const recentTransactions = [
  ['Delta Air Lines', 'Travel', 'Sapphire ••4821', 'Dec 12', '-$384.00', ''],
  ['Payroll Deposit — Linear', 'Income', 'Checking ••1094', 'Dec 10', '+$4,850.00', 'text-[#C5F36B]'],
  ["Trader Joe's #114", 'Groceries', 'Amex Gold ••3309', 'Dec 09', '-$118.45', ''],
  ['AWS Cloud Services', 'Subscriptions', 'Sapphire ••4821', 'Dec 08', '-$42.18', ''],
];

const transactions = [
  { title: 'Grocery market', category: 'Food & dining', amount: '-₹2,450', icon: HiOutlineBanknotes },
  { title: 'Monthly salary', category: 'Income', amount: '+₹85,000', icon: HiOutlineArrowRight },
  { title: 'Electricity bill', category: 'Utilities', amount: '-₹1,820', icon: HiOutlineCreditCard },
];

function BrandMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 36 36" className="h-9 w-9 shrink-0">
      <rect x="1" y="1" width="34" height="34" rx="10" fill="#181A18" stroke="#2B2E2A" />
      <path d="M8 13.5 18 8l10 5.5-10 5.7L8 13.5Z" fill="#C5F36B" />
      <path d="m8 19 10 5.6L28 19" fill="none" stroke="#C5F36B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Reveal({ children, className = '', delay = 0 }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 22, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: reduceMotion ? 0 : 0.65, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function ProductPreview() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="vaultix-preview preserve-3d relative mx-auto w-full max-w-[690px] rounded-2xl border p-3 shadow-2xl sm:p-5"
      initial={reduceMotion ? false : { opacity: 0, y: 30, rotateX: 5, rotateY: -5 }}
      animate={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0 }}
      whileHover={reduceMotion ? undefined : { rotateX: -1, rotateY: 1, y: -3 }}
      transition={{ duration: reduceMotion ? 0 : 0.85, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformPerspective: 1200 }}
    >
      <div className="flex items-center justify-between border-b pb-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#5E615B]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#5E615B]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#C5F36B]" />
          <span className="ml-2 hidden rounded-md px-2.5 py-1 font-mono text-[10px] sm:inline">vaultix.app / overview</span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-wide">
          <span className="h-2 w-2 rounded-full bg-[#C5F36B]" />
          THIS MONTH
        </div>
      </div>

      <div className="grid gap-3 pt-4 sm:grid-cols-12">
        <div className="space-y-3 sm:col-span-8">
          <div className="grid grid-cols-2 gap-3">
            <div className="vaultix-preview-card rounded-xl border p-4">
              <p className="font-mono text-[10px] tracking-wider">TOTAL BALANCE</p>
              <p className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">₹2,48,560</p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs text-[#C5F36B]">
                <HiOutlineArrowRight className="h-3.5 w-3.5 -rotate-45" /> On track this month
              </span>
            </div>
            <div className="vaultix-preview-card rounded-xl border p-4">
              <p className="font-mono text-[10px] tracking-wider">MONTHLY SAVINGS</p>
              <p className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">₹18,240</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-[#C5F36B]"
                  initial={{ width: reduceMotion ? '68%' : 0 }}
                  animate={{ width: '68%' }}
                  transition={{ duration: reduceMotion ? 0 : 1, delay: 0.4 }}
                />
              </div>
            </div>
          </div>

          <div className="vaultix-preview-card rounded-xl border p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">Cash flow</p>
                <p className="mt-0.5 text-xs opacity-60">Income and spending over the last 6 months</p>
              </div>
              <span className="rounded-full border px-2.5 py-1 font-mono text-[10px]">6 MONTHS</span>
            </div>
            <svg viewBox="0 0 520 132" className="h-32 w-full" role="img" aria-label="Sample cash flow chart">
              <defs>
                <linearGradient id="cashFlowFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#C5F36B" stopOpacity=".22" />
                  <stop offset="100%" stopColor="#C5F36B" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[25, 58, 91, 124].map((y) => (
                <line key={y} x1="8" x2="512" y1={y} y2={y} stroke="currentColor" strokeOpacity=".09" />
              ))}
              <path d="M8 94 C47 89 58 67 92 75 S147 87 176 57 S230 64 260 48 S318 65 344 40 S403 47 428 31 S481 35 512 15 V124 H8Z" fill="url(#cashFlowFill)" />
              <path d="M8 94 C47 89 58 67 92 75 S147 87 176 57 S230 64 260 48 S318 65 344 40 S403 47 428 31 S481 35 512 15" fill="none" stroke="#C5F36B" strokeWidth="3" strokeLinecap="round" className="animate-flow-line" />
              <path d="M8 108 C50 105 60 99 92 102 S146 91 176 99 S227 90 260 96 S314 79 344 87 S398 74 428 81 S480 68 512 73" fill="none" stroke="#8FB938" strokeWidth="2" strokeDasharray="5 6" />
            </svg>
            <div className="flex justify-between px-1 font-mono text-[10px] opacity-50">
              {['JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map((month) => <span key={month}>{month}</span>)}
            </div>
          </div>
        </div>

        <div className="vaultix-preview-card rounded-xl border p-4 sm:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold">Recent activity</p>
            <HiOutlineArrowRight className="h-4 w-4 opacity-50" />
          </div>
          <div className="space-y-4">
            {transactions.map(({ title, category, amount, icon: Icon }) => (
              <div key={title} className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5">
                  <Icon className="h-4 w-4 text-[#C5F36B]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">{title}</p>
                  <p className="mt-0.5 truncate text-[10px] opacity-50">{category}</p>
                </div>
                <span className={`shrink-0 font-mono text-[10px] ${amount.startsWith('+') ? 'text-[#C5F36B]' : ''}`}>{amount}</span>
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-lg border p-3">
            <div className="flex items-center gap-2">
              <HiOutlineSparkles className="h-4 w-4 text-[#C5F36B]" />
              <span className="font-mono text-[10px]">A NOTE FOR YOU</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed opacity-65">Your dining spend is close to its monthly budget.</p>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between px-1 font-mono text-[9px] opacity-45">
        <span>ILLUSTRATIVE PRODUCT PREVIEW</span>
        <span>YOUR MONEY, IN FOCUS</span>
      </div>
    </motion.div>
  );
}

function InteractiveWorkspace() {
  const [timeframe, setTimeframe] = useState('30d');
  const reduceMotion = useReducedMotion();
  const timeframeValue = timeframeData[timeframe];

  return (
    <div className="landing-workspace overflow-hidden rounded-2xl border">
      <div className="flex flex-col justify-between gap-5 border-b px-4 py-5 sm:px-6 lg:flex-row lg:items-end">
        <div>
          <p className="landing-eyebrow">INTERACTIVE WORKSPACE</p>
          <h3 className="landing-section-title max-w-2xl">Every Metric, Category, and Receipt in One View.</h3>
        </div>
        <div className="flex self-start rounded-full border p-1" role="group" aria-label="Timeframe selector">
          {Object.keys(timeframeData).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={timeframe === item}
              onClick={() => setTimeframe(item)}
              className={`rounded-full px-4 py-1.5 font-mono text-[10px] transition-colors ${timeframe === item ? 'bg-[#C5F36B] text-[#141F00]' : 'text-current opacity-55 hover:opacity-100'}`}
            >
              {item.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <motion.div
        key={timeframe}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.35 }}
        className="grid grid-cols-1 gap-4 p-4 md:p-6 lg:grid-cols-12"
      >
        <div className="landing-workspace-card flex flex-col justify-between rounded-xl border p-5 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h4 className="font-semibold">Monthly Spending Breakdown</h4>
              <p className="mt-1 text-xs opacity-45">{timeframeValue.label}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-semibold tracking-tight">{timeframeValue.total}</p>
              <p className="mt-1 font-mono text-[10px] text-[#C5F36B]">-8.1% below average</p>
            </div>
          </div>
          <div className="mt-6 grid h-52 grid-cols-6 items-end gap-2 md:gap-4">
            {spendingBars.map(([month, height, color], index) => (
              <div key={month} className="flex h-full flex-col items-center justify-end gap-2">
                <motion.div
                  initial={reduceMotion ? false : { height: 0 }}
                  animate={{ height }}
                  transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : index * 0.06 }}
                  className={`w-full rounded-t-md ${color}`}
                />
                <span className={`font-mono text-[10px] ${month === 'Dec' ? 'text-[#C5F36B]' : 'opacity-45'}`}>{month}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="landing-workspace-card rounded-xl border p-5 lg:col-span-5">
          <h4 className="font-semibold">Category Distribution</h4>
          <p className="mt-1 text-xs opacity-45">Share of total monthly outflow</p>
          <div className="mt-6 space-y-5">
            {categoryDistribution.map(([name, amount, width, color]) => (
              <div key={name}>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span>{name}</span>
                  <span className="shrink-0 font-mono text-[10px] opacity-55">{amount}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[.06]">
                  <motion.div
                    initial={reduceMotion ? false : { width: 0 }}
                    animate={{ width }}
                    transition={{ duration: reduceMotion ? 0 : 0.65 }}
                    className={`h-full rounded-full ${color}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="landing-workspace-card overflow-hidden rounded-xl border lg:col-span-12">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-4">
            <h4 className="font-semibold">Recent Transactions</h4>
            <span className="font-mono text-[10px] opacity-45">Showing 4 of 128 entries</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead>
                <tr className="border-b text-[10px] uppercase tracking-wider opacity-45">
                  <th className="px-5 pb-3 pt-4 font-medium">Merchant</th>
                  <th className="pb-3 pt-4 font-medium">Category</th>
                  <th className="pb-3 pt-4 font-medium">Account</th>
                  <th className="pb-3 pt-4 font-medium">Date</th>
                  <th className="px-5 pb-3 pt-4 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {recentTransactions.map(([merchant, category, account, date, amount, amountColor]) => (
                  <tr key={merchant} className="text-xs transition-colors hover:bg-white/[.025]">
                    <td className="px-5 py-3.5 font-medium">{merchant}</td>
                    <td className={`py-3.5 ${category === 'Income' ? 'text-[#C5F36B]' : 'opacity-60'}`}>{category}</td>
                    <td className="py-3.5 font-mono text-[10px] opacity-45">{account}</td>
                    <td className="py-3.5 font-mono text-[10px] opacity-45">{date}</td>
                    <td className={`px-5 py-3.5 text-right font-mono text-[11px] ${amountColor}`}>{amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const closeMenu = () => setMenuOpen(false);

  return (
    <main id="top" className="landing-page min-h-screen overflow-hidden">
      <header className="landing-header sticky top-0 z-40 border-b backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <a href="#top" className="flex items-center gap-2.5" aria-label="Vaultix home">
            <BrandMark />
            <span className="font-display text-lg font-bold tracking-tight">Vaultix</span>
          </a>

          <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
            <a className="landing-nav-link" href="#product">Product</a>
            <a className="landing-nav-link" href="#features">Features</a>
            <a className="landing-nav-link" href="#how-it-works">How it works</a>
            <a className="landing-nav-link" href="#showcase">Workspace</a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link to="/login" className="landing-nav-link px-3 py-2">Log in</Link>
            <Link to="/register" className="landing-button">
              Get started <HiOutlineArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <button
            type="button"
            className="landing-menu-button inline-flex md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <HiOutlineXMark className="h-5 w-5" /> : <HiOutlineBars3 className="h-5 w-5" />}
          </button>
        </div>
        {menuOpen && (
          <nav aria-label="Mobile navigation" className="landing-mobile-nav md:hidden">
            <a href="#product" onClick={closeMenu}>Product</a>
            <a href="#features" onClick={closeMenu}>Features</a>
            <a href="#how-it-works" onClick={closeMenu}>How it works</a>
            <a href="#showcase" onClick={closeMenu}>Workspace</a>
            <div className="flex gap-3 border-t pt-4">
              <Link to="/login" onClick={closeMenu} className="landing-mobile-secondary">Log in</Link>
              <Link to="/register" onClick={closeMenu} className="landing-button flex-1">Get started <HiOutlineArrowRight className="h-4 w-4" /></Link>
            </div>
          </nav>
        )}
      </header>

      <section className="landing-hero relative border-b px-5 pb-16 pt-16 sm:px-8 sm:pb-24 sm:pt-24 lg:pt-28">
        <div className="landing-grid pointer-events-none absolute inset-0" />
        <div className="landing-glow pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[.88fr_1.12fr] lg:gap-10">
          <div className="relative z-10">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.55 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-[10px] tracking-[.12em] sm:text-[11px]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#C5F36B]" />
              MONEY MANAGEMENT, MADE CLEAR
            </motion.div>
            <motion.h1
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.65, delay: 0.08 }}
              className="max-w-[660px] font-display text-4xl font-bold leading-[1.08] tracking-[-.045em] sm:text-5xl lg:text-[60px]"
            >
              Your money, in focus. <span className="text-[#C5F36B]">Your next move, clear.</span>
            </motion.h1>
            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.65, delay: 0.16 }}
              className="mt-6 max-w-xl text-base leading-7 opacity-65 sm:text-lg sm:leading-8"
            >
              Understand your spending, shape a budget that works, and make progress toward the things that matter—with one calmer view of your finances.
            </motion.p>
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.6, delay: 0.24 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link to="/register" className="landing-button landing-button-large">
                Start for free <HiOutlineArrowRight className="h-4 w-4" />
              </Link>
              <a href="#product" className="landing-secondary-button">
                Take a look <HiOutlineArrowRight className="h-4 w-4" />
              </a>
            </motion.div>
            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-5 text-xs opacity-55">
              <span className="inline-flex items-center gap-2"><HiOutlineShieldCheck className="h-4 w-4 text-[#C5F36B]" /> Your data stays yours</span>
              <span className="hidden h-4 w-px sm:block" />
              <span>No spreadsheets. No guesswork.</span>
            </div>
          </div>

          <div className="perspective-stage relative">
            <ProductPreview />
            <motion.div
              className="landing-float-card absolute -left-2 top-8 hidden rounded-xl border p-3 shadow-xl sm:block lg:-left-7"
              animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C5F36B]/15 text-[#C5F36B]"><HiOutlineCheck className="h-4 w-4" /></span>
                <div><p className="text-xs font-semibold">Budget in view</p><p className="mt-0.5 text-[10px] opacity-55">Dining · 72% used</p></div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section id="product" className="scroll-mt-20 border-y px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-[1240px]">
          <Reveal className="mb-12 max-w-2xl md:mb-16">
            <p className="landing-eyebrow">CORE CAPABILITIES</p>
            <h2 className="landing-section-title">Built for Everyday Precision, Not Spreadsheets.</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#B5B8B0]">Every module in Vaultix works together to turn raw bank transactions into clear, actionable decisions.</p>
          </Reveal>
          <div id="features" className="grid scroll-mt-24 grid-cols-1 items-stretch gap-6 md:grid-cols-6 lg:grid-cols-12">
            {features.map(({ icon: Icon, title, description, label, span }, index) => (
              <Reveal key={title} delay={index * 0.08} className={`landing-feature-card ${span}`}>
                <div className="flex h-full flex-col justify-between gap-6">
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[#243600] text-[#C5F36B]"><Icon className="h-5 w-5" /></span>
                      {label && <span className="font-mono text-[10px] font-medium text-[#A1A1AA]">{label}</span>}
                    </div>
                    <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#B5B8B0]">{description}</p>
                  </div>
                  {title === 'Automated Expense Tracking' && (
                    <div className="rounded-lg border border-[#2B2E2A] bg-[#101110] p-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#B5B8B0]">Auto-tagged: <span className="text-[#F4F3ED]">Software &amp; Tools</span></span>
                        <span className="font-mono text-[12px] text-[#C5F36B]">$29.00</span>
                      </div>
                      <div className="mt-2 flex gap-2 text-[11px]">
                        <span className="rounded-full border border-[#2B2E2A] px-2.5 py-0.5 text-[#B5B8B0]">Tax Deductible</span>
                        <span className="rounded-full bg-[#243600] px-2.5 py-0.5 text-[#C5F36B]">Verified</span>
                      </div>
                    </div>
                  )}
                  {title === 'Smart Budgeting' && (
                    <div className="rounded-lg border border-[#2B2E2A] bg-[#101110] p-4">
                      <div className="flex items-center justify-between text-xs">
                        <span>Dining Out</span>
                        <span className="font-mono text-[#B5B8B0]">$412 / $550</span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#1F221F]"><div className="h-full w-[75%] rounded-full bg-[#C5F36B]" /></div>
                    </div>
                  )}
                  {title === 'Spending Analytics' && (
                    <div className="border-t border-[#2B2E2A] pt-2">
                      <div className="flex h-10 items-end gap-1.5">
                        {['45%', '62%', '52%', '78%', '92%', '68%'].map((height, barIndex) => (
                          <div key={barIndex} className={`flex-1 rounded-sm ${barIndex === 2 || barIndex === 5 ? 'bg-[#8FB938]' : barIndex === 4 ? 'bg-[#C5F36B]' : 'bg-[#2B2E2A]'}`} style={{ height }} />
                        ))}
                      </div>
                      <div className="mt-1 flex justify-between text-[9px] text-[#999D96]">
                        {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((month) => <span key={month}>{month}</span>)}
                      </div>
                    </div>
                  )}
                  {title === 'Recurring Transactions' && (
                    <div className="flex items-center justify-between rounded-lg border border-[#2B2E2A] bg-[#101110] px-3 py-2 text-xs text-[#B5B8B0]">
                      <span>7 active subscriptions</span>
                      <span className="font-mono text-[#C5F36B]">$184/mo</span>
                    </div>
                  )}
                  {title === 'Financial Insights' && (
                    <div className="flex items-center gap-2 rounded-lg border border-[#2B2E2A] bg-[#101110] px-3 py-2 text-xs">
                      <span className="h-2 w-2 rounded-full bg-[#C5F36B]" />
                      <span>Projected surplus: +$1,140</span>
                    </div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="showcase" className="scroll-mt-20 border-b px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <Reveal delay={0.08}>
            <InteractiveWorkspace />
          </Reveal>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20 border-b px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-[1240px]">
          <Reveal className="mx-auto mb-14 max-w-2xl text-center md:mb-16">
            <p className="landing-eyebrow">HOW IT WORKS</p>
            <h2 className="landing-section-title">From Scattered Accounts to Complete Clarity in Three Steps.</h2>
          </Reveal>
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
            {[
              ['Step 1', 'account_balance', 'Connect Your Accounts', 'Link checking, savings, and credit cards in under 60 seconds with read-only, bank-grade encryption.', 'Read-only Plaid Sync', '256-bit TLS'],
              ['Step 2', 'category', 'Set Smart Rules & Caps', 'Vaultix auto-categorizes every transaction and builds adaptive monthly budgets around your real habits.', 'Auto-categorization', '99.2% match'],
              ['Step 3', 'trending_up', 'Forecast & Grow', 'See upcoming recurring bills, daily safe-to-spend limits, and projected monthly savings at a glance.', 'Monthly Surplus', '+$1,140.00'],
            ].map(([step, iconName, title, description, left, right], index) => (
              <Reveal key={step} delay={index * 0.08} className="landing-step landing-how-step">
                <div className="flex flex-col justify-between gap-6">
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="rounded-full border border-[#BAE638]/40 bg-[#243600] px-3 py-1 font-mono text-[10px] text-[#BAE638]">{step}</span>
                      <span className="text-[22px] text-[#C5F36B]" aria-hidden="true">{iconName === 'account_balance' ? '▦' : iconName === 'category' ? '▥' : '↗'}</span>
                    </div>
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#B5B8B0]">{description}</p>
                  </div>
                  <div className="flex items-center justify-between rounded-md border border-[#2B2E2A] bg-[#101110] px-3 py-2 font-mono text-[11px] text-[#B5B8B0]">
                    <span>{left}</span><span className="text-[#C5F36B]">{right}</span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-24">
        <Reveal className="landing-cta relative mx-auto max-w-7xl overflow-hidden rounded-2xl border px-6 py-12 text-center sm:px-12 sm:py-16">
          <div className="landing-cta-glow pointer-events-none absolute inset-0" />
          <div className="relative">
            <p className="landing-eyebrow">YOUR NEXT CHAPTER, ON YOUR TERMS</p>
            <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">Make room for a clearer way forward.</h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 opacity-60">Start building a more useful picture of your money with Vaultix.</p>
            <Link to="/register" className="landing-button landing-button-large mt-7">
              Create your account <HiOutlineArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-[#2B2E2A] bg-[#101110] py-12 sm:py-16">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 border-b border-[#2B2E2A] pb-12 md:grid-cols-12">
            <div className="flex flex-col gap-4 md:col-span-5">
              <a href="#top" className="flex items-center gap-2.5" aria-label="Vaultix home">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#C5F36B] text-[#101110]">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M4 6.5L10.5 18.5H13.5L20 6.5H16.4L12 15L7.6 6.5H4Z" fill="currentColor" />
                    <circle cx="12" cy="6.5" r="2" fill="currentColor" />
                  </svg>
                </span>
                <span className="font-display text-lg font-bold tracking-tight">Vaultix</span>
              </a>
              <p className="max-w-xs text-sm leading-6 text-[#999D96]">
                Modern expense tracking and personal finance intelligence built for clarity and control.
              </p>
            </div>

            <div className="flex flex-col gap-3 md:col-span-2">
              <h3 className="text-xs font-semibold">Product</h3>
              <a href="#features" className="text-sm text-[#999D96] transition-colors hover:text-[#F4F3ED]">Features</a>
              <a href="#how-it-works" className="text-sm text-[#999D96] transition-colors hover:text-[#F4F3ED]">How It Works</a>
              <a href="#showcase" className="text-sm text-[#999D96] transition-colors hover:text-[#F4F3ED]">Benefits</a>
            </div>

            <div className="flex flex-col gap-3 md:col-span-2">
              <h3 className="text-xs font-semibold">Company</h3>
              <a href="#top" className="text-sm text-[#999D96] transition-colors hover:text-[#F4F3ED]">Security</a>
              <a href="#top" className="text-sm text-[#999D96] transition-colors hover:text-[#F4F3ED]">Changelog</a>
              <a href="#top" className="text-sm text-[#999D96] transition-colors hover:text-[#F4F3ED]">Contact</a>
            </div>

            <div className="flex flex-col gap-3 md:col-span-3">
              <h3 className="text-xs font-semibold">Legal</h3>
              <a href="#top" className="text-sm text-[#999D96] transition-colors hover:text-[#F4F3ED]">Privacy Policy</a>
              <a href="#top" className="text-sm text-[#999D96] transition-colors hover:text-[#F4F3ED]">Terms of Service</a>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 pt-8 font-mono text-[12px] text-[#999D96] sm:flex-row">
            <p>© 2026 Vaultix Technologies Inc. All rights reserved.</p>
            <p>Read-only bank connectivity · SOC 2 Type II</p>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default LandingPage;
