export const PRODUCT_CATEGORIES = {
  HOODIES: 'hoodies',
  SWEATPANTS: 'sweatpants'
} as const;

export const ORDER_STATUSES = {
  PENDING: 'pending',
  PAID: 'paid',
  UNPAID: 'unpaid'
} as const;

export const COUPON_TYPES = {
  PERCENTAGE: 'percentage',
  FIXED: 'fixed'
} as const;

export const USER_ROLES = {
  ADMIN: 'admin',
  CUSTOMER: 'customer'
} as const;

export const PRODUCT_SIZES = ['XS', 'S', 'M', 'L', 'XL'] as const;

export const CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD'
});

export const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric'
});

export const ADMIN_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'products', label: 'Products' },
  { id: 'orders', label: 'Orders' },
  { id: 'users', label: 'Users' },
  { id: 'coupons', label: 'Coupons' }
] as const;

export const NAVIGATION_ITEMS = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Shop' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
  { href: '/faq', label: 'FAQ' }
] as const;

export const BUSINESS_HOURS = {
  WEEKDAYS: 'Monday - Friday: 9:00 AM - 8:00 PM',
  SATURDAY: 'Saturday: 10:00 AM - 6:00 PM',
  SUNDAY: 'Sunday: 12:00 PM - 5:00 PM'
} as const;

export const CONTACT_INFO = {
  ADDRESS: '123 Fashion District, New York, NY 10001',
  PHONE: '+1 (555) 123-4567',
  EMAIL: 'hello@luxe.com'
} as const;

export const SOCIAL_LINKS = {
  INSTAGRAM: '#',
  TWITTER: '#',
  FACEBOOK: '#'
} as const;

export const PRODUCT_FEATURES = [
  'Premium cotton blend',
  'Pre-shrunk fabric',
  'Machine washable',
  'Sustainable materials'
] as const;

export const FADE_IN_ANIMATION = 'fade-in';
export const LUXURY_BTN_CLASS = 'luxury-btn';
export const PRODUCT_CARD_CLASS = 'product-card';
