import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
console.log('Using API URL:', API_URL);

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token to requests
api.interceptors.request.use(
  async (config) => {
    // Skip adding token for specific routes that don't require authentication
    const publicRoutes = ['/auth', '/products'];
    const isPublicRoute = publicRoutes.some(route => config.url.startsWith(route));
    
    // Only skip auth for GET requests to product reviews
    const isPublicProductReview = config.url.startsWith('/user/reviews/product') && config.method?.toLowerCase() === 'get';
    
    if (!isPublicRoute && !isPublicProductReview) {
      try {
        // Get session token from Clerk
        const token = await window.Clerk?.session?.getToken();
        if (!token) {
          console.warn('No authorization token available for protected route:', config.url);
          // Dispatch unauthorized event
          window.dispatchEvent(new CustomEvent('unauthorized'));
          return Promise.reject(new Error('Please sign in to continue'));
        }
        
        // Add token to Authorization header
        config.headers.Authorization = `Bearer ${token}`;
        console.log('Added auth token to request:', config.url);
      } catch (error) {
        console.error('Error getting token:', error);
        window.dispatchEvent(new CustomEvent('unauthorized'));
        return Promise.reject(new Error('Please sign in to continue'));
      }
    }
    
    // For file uploads, let the browser set the content type
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    
    console.log('Making request to:', config.method?.toUpperCase(), config.url);
    console.log('Request headers:', config.headers);
    
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    // Only log successful responses
    if (response.status >= 200 && response.status < 300) {
      console.log('Response from server:', {
        url: response.config.url,
        status: response.status,
        data: response.data,
      });
    }
    return response;
  },
  (error) => {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error('Response error:', {
        url: error.config?.url,
        status: error.response.status,
        data: error.response.data,
        headers: error.response.headers,
      });
      
      // Handle 401 Unauthorized
      if (error.response.status === 401) {
        console.error('Authentication error - redirecting to login');
        // Dispatch an event that components can listen to
        window.dispatchEvent(new CustomEvent('unauthorized'));
        // Don't throw here, let the component handle the error
        return Promise.reject(error.response.data);
      }
      
      // For other errors, pass through the error response data
      return Promise.reject(error.response.data);
    } else if (error.request) {
      // The request was made but no response was received
      console.error('No response received:', error.request);
      return Promise.reject(new Error('No response from server. Please check your connection.'));
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('Request setup error:', error.message);
      return Promise.reject(error);
    }
  }
);

/**
 * Get all reviews for a product
 * @param {string} productId - ID of the product
 * @param {number} page - Page number
 * @param {number} limit - Number of reviews per page
 * @returns {Promise<Object>} Reviews data
 */
export const getProductReviews = async (productId, page = 1, limit = 10) => {
  try {
    console.log(`Fetching reviews for product ${productId} (page ${page}, limit ${limit})`);
    
    const response = await api.get(`/user/reviews/product/${productId}`, {
      params: { page, limit }
    });
    
    console.log('Product reviews fetched successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching product reviews:', error);
    throw error;
  }
};

/**
 * Create a new review
 * @param {FormData} formData - Review data including images
 * @returns {Promise<Object>} Created review
 */
export const createReview = async (formData) => {
  try {
    console.log('Creating review with form data:', {
      rating: formData.get('rating'),
      title: formData.get('title'),
      comment: formData.get('comment'),
      productId: formData.get('productId'),
      imageCount: formData.getAll('images').length
    });

    // Get fresh auth token
    const token = await window.Clerk?.session?.getToken();
    if (!token) {
      throw new Error('Please sign in to continue');
    }

    try {
      const response = await api.post('/user/reviews', formData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      // If this is a duplicate review error, update the existing review
      if (error.response?.status === 400 && error.response?.data?.existingReviewId) {
        console.log('Updating existing review:', error.response.data.existingReviewId);
        
        // Get a fresh token for the update request
        const freshToken = await window.Clerk?.session?.getToken();
        if (!freshToken) {
          throw new Error('Please sign in to continue');
        }

        try {
          const updateResponse = await api.put(`/user/reviews/${error.response.data.existingReviewId}`, formData, {
            headers: {
              'Authorization': `Bearer ${freshToken}`
            }
          });
          return {
            ...updateResponse.data,
            isUpdate: true
          };
        } catch (updateError) {
          if (updateError.response?.status === 401) {
            // If token expired during update, try to refresh and update again
            const refreshedToken = await window.Clerk?.session?.getToken();
            if (!refreshedToken) {
              throw new Error('Please sign in to continue');
            }
            
            const retryResponse = await api.put(`/user/reviews/${error.response.data.existingReviewId}`, formData, {
              headers: {
                'Authorization': `Bearer ${refreshedToken}`
              }
            });
            return {
              ...retryResponse.data,
              isUpdate: true
            };
          }
          throw updateError;
        }
      }
      // For other errors, return the error response data
      return error.response?.data || error;
    }
  } catch (error) {
    console.error('Error creating review:', error);
    throw error;
  }
};

/**
 * Update a review
 * @param {string} reviewId - ID of the review to update
 * @param {FormData} formData - Updated review data including images
 * @returns {Promise<Object>} Updated review
 */
export const updateReview = async (reviewId, formData) => {
  try {
    const token = await window.Clerk?.session?.getToken();
    if (!token) {
      throw new Error('Please sign in to continue');
    }

    const response = await api.put(`/user/reviews/${reviewId}`, formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error updating review:', error);
    throw error;
  }
};

/**
 * Delete a review
 * @param {string} reviewId - ID of the review to delete
 * @returns {Promise<Object>} Deletion confirmation
 */
export const deleteReview = async (reviewId) => {
  try {
    const token = await window.Clerk?.session?.getToken();
    if (!token) {
      throw new Error('Please sign in to continue');
    }

    console.log(`Deleting review ${reviewId}`);
    const response = await api.delete(`/user/reviews/${reviewId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    });
    console.log('Review deleted successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error deleting review:', error);
    throw error;
  }
};

/**
 * Get a review by ID
 * @param {string} reviewId - ID of the review
 * @returns {Promise<Object>} Review data
 */
export const getReviewById = async (reviewId) => {
  try {
    const token = await window.Clerk?.session?.getToken();
    if (!token) {
      throw new Error('Please sign in to continue');
    }

    const response = await api.get(`/user/reviews/${reviewId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching review:', error);
    throw error;
  }
};

/**
 * Get reviews by a user
 * @param {string} userId - ID of the user
 * @param {number} page - Page number for pagination
 * @param {number} limit - Number of reviews per page
 * @returns {Promise<Object>} Reviews and pagination data
 */
export const getUserReviews = async (userId, page = 1, limit = 10) => {
  try {
    const token = await window.Clerk?.session?.getToken();
    if (!token) {
      throw new Error('Please sign in to continue');
    }

    console.log(`Fetching reviews for user ${userId} (page ${page}, limit ${limit})`);
    
    const response = await api.get(`/user/reviews/user/${userId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      params: { page, limit }
    });
    
    console.log('User reviews fetched successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching user reviews:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
    });
    throw {
      message: error.message || 'Failed to fetch user reviews',
      status: error.response?.status,
      data: error.response?.data
    };
  }
};

/**
 * Get rating summary for a product
 * @param {string} productId - ID of the product
 * @returns {Promise<Object>} Rating summary data
 */
export const getProductRatingSummary = async (productId) => {
  try {
    const response = await api.get(`/user/reviews/product/${productId}/summary`);
    return response.data;
  } catch (error) {
    console.error('Error fetching product rating summary:', error);
    throw error;
  }
};
