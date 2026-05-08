export const CONFIG = {
  // Use environment variable for the server URL
  API_BASE_URL: (process.env.EXPO_PUBLIC_SERVER_URL?.replace(/\/$/, '') || 'https://notifierbot.onrender.com') + '/api',
  // API key for resources (if separate)
  RESOURCES_API: 'https://shhapi-ashy.vercel.app/api',
};
