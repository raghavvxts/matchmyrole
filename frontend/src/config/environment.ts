/**
 * Centralized Environment Configuration
 * 
 * Do not use `import.meta.env` directly in React components.
 * Import from this config file instead.
 */

export const environment = {
  apiUrl: (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, ""),
  vercelScan: import.meta.env.VITE_VERCEL_SCAN === true,
  isDevelopment: import.meta.env.MODE === 'development',
  isProduction: import.meta.env.MODE === 'production',
};
