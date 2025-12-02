import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// ... existing functions ...

export const getProductById = async (productId, token) => {
  if (!productId) {
    throw new Error('No product ID provided');
  }

  try {
    const url = `${API_URL}/products/${productId}`;
    console.log('Fetching product from:', url);
    
    const response = await axios.get(url, {
      headers: {
        'Authorization': token ? `Bearer ${token}` : '',
        'Content-Type': 'application/json',
      },
      validateStatus: (status) => status < 500, // Don't throw for 404
    });
    
    console.log('Product API response:', response.data);
    
    if (response.status === 404) {
      throw new Error('Product not found');
    }
    
    if (!response.data) {
      throw new Error('No data received from server');
    }
    
    // Handle different response structures
    return response.data.data || response.data;
    
  } catch (error) {
    console.error('Error in getProductById:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
    });
    
    if (error.response?.status === 404) {
      throw new Error('Product not found');
    }
    
    throw new Error(error.response?.data?.message || 'Failed to fetch product');
  }
};

export const getProducts = async (params = {}) => {
  try {
    const response = await axios.get(`${API_URL}/products`, {
      params,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data.data || response.data;
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
};

// ... rest of the file ...
