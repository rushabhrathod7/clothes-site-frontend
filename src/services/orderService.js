import axios from 'axios';
import { API_URL } from '@/config';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true // Keep this for other cookies
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    // Skip adding token for specific routes that don't require authentication
    const publicRoutes = ['/auth', '/products'];
    const isPublicRoute = publicRoutes.some(route => config.url.startsWith(route));
    
    if (!isPublicRoute) {
      try {
        // Get session token from Clerk
        const token = await window.Clerk?.session?.getToken();
        if (token) {
          // Add token to Authorization header
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (error) {
        console.error('Error getting token:', error);
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Get user's orders
 * @returns {Promise<Array>} Array of orders
 */
export const getUserOrders = async () => {
  try {
    const response = await api.get('/user/orders/user/orders');
    return response.data;
  } catch (error) {
    console.error('Error fetching user orders:', error);
    throw error;
  }
};

/**
 * Create a new order
 * @param {Object} orderData - Order data
 * @returns {Promise<Object>} Created order
 */
export const createOrder = async (orderData) => {
  try {
    console.log('Creating order with data:', orderData);
    const response = await api.post('/user/orders', orderData);
    console.log('Order created successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

/**
 * Check if user has purchased a product
 * @param {string} productId - ID of the product
 * @returns {Promise<boolean>} True if user has purchased the product
 */
export const hasPurchasedProduct = async (productId) => {
  try {
    const response = await api.get(`/user/orders/purchased/${productId}`);
    return response.data.hasPurchased;
  } catch (error) {
    console.error('Error checking purchase status:', error);
    return false;
  }
}; 