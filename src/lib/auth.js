/**
 * Get the authentication token from Clerk
 * @param {Function} getToken - Clerk's getToken function
 * @returns {Promise<string|null>} The authentication token or null if not available
 */
export const getAuthToken = async (getToken) => {
  try {
    const token = await getToken();
    return token;
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
}; 