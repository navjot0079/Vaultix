import {
  HiOutlineShoppingBag,
  HiOutlineAcademicCap,
  HiOutlineFilm,
  HiOutlineHeart,
  HiOutlineTruck,
  HiOutlineGlobeAlt,
  HiOutlineHome,
  HiOutlineCurrencyRupee,
  HiOutlineGift,
  HiOutlineSparkles,
  HiOutlineBanknotes,
  HiOutlineBoltSlash,
  HiOutlineReceiptPercent,
  HiOutlineEllipsisHorizontalCircle,
} from 'react-icons/hi2';
import {
  IoFastFoodOutline,
  IoReceiptOutline,
} from 'react-icons/io5';

export const EXPENSE_CATEGORIES = [
  { value: 'Food', label: 'Food & Dining', icon: IoFastFoodOutline, color: '#C08443', bg: 'rgba(192,132,67,0.12)' },
  { value: 'Shopping', label: 'Shopping', icon: HiOutlineShoppingBag, color: '#8FB938', bg: 'rgba(143,185,56,0.12)' },
  { value: 'Bills', label: 'Bills & Utilities', icon: IoReceiptOutline, color: '#8F967F', bg: 'rgba(143,150,127,0.12)' },
  { value: 'Education', label: 'Education', icon: HiOutlineAcademicCap, color: '#82908B', bg: 'rgba(130,144,139,0.12)' },
  { value: 'Entertainment', label: 'Entertainment', icon: HiOutlineFilm, color: '#BA7860', bg: 'rgba(186,120,96,0.12)' },
  { value: 'Health', label: 'Health & Medical', icon: HiOutlineHeart, color: '#7D9B6B', bg: 'rgba(125,155,107,0.12)' },
  { value: 'Transport', label: 'Transport', icon: HiOutlineTruck, color: '#80927C', bg: 'rgba(128,146,124,0.12)' },
  { value: 'Travel', label: 'Travel', icon: HiOutlineGlobeAlt, color: '#708F85', bg: 'rgba(112,143,133,0.12)' },
  { value: 'Rent', label: 'Rent', icon: HiOutlineHome, color: '#8A775D', bg: 'rgba(138,119,93,0.12)' },
  { value: 'Investment', label: 'Investment', icon: HiOutlineCurrencyRupee, color: '#A6C85C', bg: 'rgba(166,200,92,0.12)' },
  { value: 'EMI', label: 'EMI', icon: HiOutlineBanknotes, color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
  { value: 'Gifts', label: 'Gifts', icon: HiOutlineGift, color: '#B69864', bg: 'rgba(182,152,100,0.12)' },
  { value: 'Other', label: 'Other', icon: HiOutlineEllipsisHorizontalCircle, color: '#777D73', bg: 'rgba(119,125,115,0.12)' },
];

export const INCOME_SOURCES = [
  { value: 'Salary', label: 'Salary', icon: HiOutlineBanknotes, color: '#8FB938', bg: 'rgba(143,185,56,0.12)' },
  { value: 'Freelancing', label: 'Freelancing', icon: HiOutlineSparkles, color: '#82908B', bg: 'rgba(130,144,139,0.12)' },
  { value: 'Business', label: 'Business', icon: HiOutlineShoppingBag, color: '#C08443', bg: 'rgba(192,132,67,0.12)' },
  { value: 'Investment', label: 'Investment', icon: HiOutlineCurrencyRupee, color: '#71952B', bg: 'rgba(113,149,43,0.12)' },
  { value: 'Rental', label: 'Rental Income', icon: HiOutlineHome, color: '#708F85', bg: 'rgba(112,143,133,0.12)' },
  { value: 'Passive', label: 'Passive Income', icon: HiOutlineBoltSlash, color: '#A6C85C', bg: 'rgba(166,200,92,0.12)' },
  { value: 'Gift', label: 'Gift', icon: HiOutlineGift, color: '#B69864', bg: 'rgba(182,152,100,0.12)' },
  { value: 'Refund', label: 'Refund', icon: HiOutlineReceiptPercent, color: '#80927C', bg: 'rgba(128,146,124,0.12)' },
  { value: 'Other', label: 'Other', icon: HiOutlineEllipsisHorizontalCircle, color: '#777D73', bg: 'rgba(119,125,115,0.12)' },
];

export const PAYMENT_METHODS = [
  { value: 'Cash', label: 'Cash' },
  { value: 'Credit Card', label: 'Credit Card' },
  { value: 'Debit Card', label: 'Debit Card' },
  { value: 'UPI', label: 'UPI' },
  { value: 'Net Banking', label: 'Net Banking' },
  { value: 'Wallet', label: 'Wallet' },
  { value: 'Other', label: 'Other' },
];

export const DATE_FILTERS = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'this_week', label: 'This Week' },
  { value: 'this_month', label: 'This Month' },
  { value: 'this_year', label: 'This Year' },
  { value: 'custom', label: 'Custom Range' },
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'highest', label: 'Highest Amount' },
  { value: 'lowest', label: 'Lowest Amount' },
];

export const RECURRING_FREQUENCIES = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

export const getCategoryByValue = (value) =>
  EXPENSE_CATEGORIES.find((c) => c.value === value) || EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];

export const getIncomeSourceByValue = (value) =>
  INCOME_SOURCES.find((s) => s.value === value) || INCOME_SOURCES[INCOME_SOURCES.length - 1];
