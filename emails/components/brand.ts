export const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://xrpyield.vercel.app').replace(/\/+$/, '');
export const LOGO_URL = `${APP_URL}/logo.png`;
export const DASHBOARD_URL = 'https://xrpyield.vercel.app/auth-page/login';
export const HELP_CENTER_URL = 'https://xrpyield.vercel.app/landing-page/contact';
export const BRAND_COLORS = {
  deepGreen: '#111827',
  emerald: '#22c55e',
  emeraldDark: '#1d8f47',
  emeraldSoft: '#ecfdf5',
  emeraldTint: '#f0fdf4',
  border: '#e5e7eb',
  muted: '#6b7280',
  bodyBg: '#f9fafb',
};
