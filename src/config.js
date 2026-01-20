  // src/config.js
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  // Add validation and fallback
  if (!API_BASE_URL) {
    console.error('❌ VITE_API_BASE_URL is not defined in environment variables');
  }

  export { API_BASE_URL };