// Hardcoded API base URL for now
const API_BASE_URL = 'http://localhost:5000';

// Helper function to safely parse JSON response
const parseJSON = async (response) => {
  try {
    return await response.json();
  } catch (e) {
    console.error('Failed to parse JSON response:', e);
    return { error: 'Invalid server response' };
  }
};

// Helper function to get Clerk token
const getClerkToken = async () => {
  try {
    const token = await window.Clerk?.session?.getToken();
    if (!token) {
      throw new Error('NO_TOKEN');
    }
    return token;
  } catch (error) {
    console.error('Error getting Clerk token:', error);
    throw new Error('NO_TOKEN');
  }
};

export const api = {
  get: async (endpoint, config = {}) => {
    try {
      // Get auth token for protected routes
      const publicRoutes = ['/auth', '/products'];
      const isPublicRoute = publicRoutes.some(route => endpoint.startsWith(route));
      
      let headers = {
        'Content-Type': 'application/json',
        ...config.headers,
      };

      if (!isPublicRoute) {
        const token = await getClerkToken();
        headers.Authorization = `Bearer ${token}`;
      }

      // Simple URL construction with hardcoded base URL
      const url = `${API_BASE_URL}${endpoint}`;
      const response = await fetch(url, {
        method: 'GET',
        headers,
        credentials: 'include',
        ...config,
      });
      
      if (!response.ok) {
        const errorData = await parseJSON(response);
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      return await parseJSON(response);
    } catch (error) {
      console.error('API get error:', error);
      throw new Error(error.message || 'Failed to fetch data');
    }
  },

  post: async (endpoint, data, config = {}) => {
    try {
      console.log(`Making POST request to ${endpoint}:`, {
        data,
        headers: config.headers
      });

      // Get auth token for protected routes
      const publicRoutes = ['/auth', '/products'];
      const isPublicRoute = publicRoutes.some(route => endpoint.startsWith(route));
      
      let headers = {
        'Content-Type': 'application/json',
        ...config.headers,
      };

      if (!isPublicRoute) {
        const token = await getClerkToken();
        headers.Authorization = `Bearer ${token}`;
      }

      // Simple URL construction with hardcoded base URL
      const url = `${API_BASE_URL}${endpoint}`;
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
        credentials: 'include',
        ...config,
      });
      
      const responseData = await parseJSON(response);
      console.log(`Response from ${endpoint}:`, {
        status: response.status,
        ok: response.ok,
        data: responseData
      });
      
      if (!response.ok) {
        throw new Error(
          responseData.error || 
          responseData.message || 
          `HTTP error! status: ${response.status}`
        );
      }
      
      return responseData;
    } catch (error) {
      console.error('API post error:', {
        endpoint,
        error: error.message,
        stack: error.stack
      });
      throw error;
    }
  },

  put: async (endpoint, data, config = {}) => {
    try {
      // Get auth token for protected routes
      const publicRoutes = ['/auth', '/products'];
      const isPublicRoute = publicRoutes.some(route => endpoint.startsWith(route));
      
      let headers = {
        'Content-Type': 'application/json',
        ...config.headers,
      };

      if (!isPublicRoute) {
        const token = await getClerkToken();
        headers.Authorization = `Bearer ${token}`;
      }

      // Simple URL construction with hardcoded base URL
      const url = `${API_BASE_URL}${endpoint}`;
      const response = await fetch(url, {
        method: 'PUT',
        headers,
        body: JSON.stringify(data),
        credentials: 'include',
        ...config,
      });
      
      if (!response.ok) {
        const errorData = await parseJSON(response);
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      return await parseJSON(response);
    } catch (error) {
      console.error('API put error:', error);
      throw new Error(error.message || 'Failed to update resource');
    }
  },

  delete: async (endpoint, config = {}) => {
    try {
      // Get auth token for protected routes
      const publicRoutes = ['/auth', '/products'];
      const isPublicRoute = publicRoutes.some(route => endpoint.startsWith(route));
      
      let headers = {
        'Content-Type': 'application/json',
        ...config.headers,
      };

      if (!isPublicRoute) {
        const token = await getClerkToken();
        headers.Authorization = `Bearer ${token}`;
      }

      // Simple URL construction with hardcoded base URL
      const url = `${API_BASE_URL}${endpoint}`;
      const response = await fetch(url, {
        method: 'DELETE',
        headers,
        credentials: 'include',
        ...config,
      });
      
      if (!response.ok) {
        const errorData = await parseJSON(response);
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      return await parseJSON(response);
    } catch (error) {
      console.error('API delete error:', error);
      throw new Error(error.message || 'Failed to delete resource');
    }
  },
};
