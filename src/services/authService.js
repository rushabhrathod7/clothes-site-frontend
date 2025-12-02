import { useAuth } from '@clerk/clerk-react';

// Get the authentication token from Clerk
export const getAuthToken = async (getToken) => {
  try {
    // Get the JWT token without specifying a template
    const token = await getToken();
    if (!token) {
      throw new Error('No token available');
    }
    return token;
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
};

// Custom hook for authentication
export const useAuthService = () => {
  const { isSignedIn, user, signOut } = useAuth();

  return {
    isAuthenticated: isSignedIn,
    currentUser: user,
    logout: signOut
  };
};
