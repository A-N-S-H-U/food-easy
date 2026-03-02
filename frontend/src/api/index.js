const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : ''
  };
};

export const authAPI = {
  login: async (username, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    return response.json();
  },
  
  getAdmin: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/admin`, {
      headers: getAuthHeaders()
    });
    return response.json();
  }
};

export const foodAPI = {
  getAllFoodItems: async () => {
    const response = await fetch(`${API_BASE_URL}/food`);
    return response.json();
  },
  
  addFoodItem: async (foodItem) => {
    const response = await fetch(`${API_BASE_URL}/food`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(foodItem)
    });
    return response.json();
  },
  
  updateFoodItem: async (id, updates) => {
    const response = await fetch(`${API_BASE_URL}/food/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updates)
    });
    return response.json();
  },
  
  deleteFoodItem: async (id) => {
    const response = await fetch(`${API_BASE_URL}/food/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return response.json();
  },
  
  toggleAvailability: async (id) => {
    const response = await fetch(`${API_BASE_URL}/food/${id}/toggle`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    return response.json();
  }
};

export const orderAPI = {
  get: async (url) => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },
  
  getAllOrders: async () => {
    const response = await fetch(`${API_BASE_URL}/orders`);
    return response.json();
  },
  
  getTodayOrders: async () => {
    const response = await fetch(`${API_BASE_URL}/orders/today`);
    return response.json();
  },
  
  createOrder: async (order) => {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });
    return response.json();
  },
  
  updateOrderStatus: async (id, status) => {
    const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status })
    });
    return response.json();
  },
  
  deleteOrder: async (id) => {
    const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return response.json();
  },
  
  getOrderStats: async () => {
    const response = await fetch(`${API_BASE_URL}/orders/stats`, {
      headers: getAuthHeaders()
    });
    return response.json();
  }
};

export const analyticsAPI = {
  getAnalytics: async (period = 'week') => {
    const response = await fetch(`${API_BASE_URL}/analytics?period=${period}`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },
  
  getRevenueByCategory: async (period = 'month') => {
    const response = await fetch(`${API_BASE_URL}/analytics/revenue/category?period=${period}`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },
  
  getCustomerAnalytics: async (period = 'month') => {
    const response = await fetch(`${API_BASE_URL}/analytics/customers?period=${period}`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },
  
  exportOrders: async (startDate, endDate, format = 'json') => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    params.append('format', format);
    
    const response = await fetch(`${API_BASE_URL}/analytics/export?${params}`, {
      headers: getAuthHeaders()
    });
    return response.json();
  }
};

export const settingsAPI = {
  getSettings: async () => {
    const response = await fetch(`${API_BASE_URL}/settings`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },
  
  updateSettings: async (settings) => {
    const response = await fetch(`${API_BASE_URL}/settings`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(settings)
    });
    return response.json();
  }
};

// Default export for easy importing
const api = {
  ...authAPI,
  ...foodAPI,
  ...orderAPI,
  ...analyticsAPI,
  ...settingsAPI,
  get: (url, headers = {}) => fetch(url, { headers: { ...getAuthHeaders(), ...headers } }),
  post: (url, body, headers = {}) => fetch(url, { 
    method: 'POST', 
    headers: { ...getAuthHeaders(), ...headers }, 
    body: JSON.stringify(body) 
  }),
  put: (url, body, headers = {}) => fetch(url, { 
    method: 'PUT', 
    headers: { ...getAuthHeaders(), ...headers }, 
    body: JSON.stringify(body) 
  }),
  delete: (url, headers = {}) => fetch(url, { 
    method: 'DELETE', 
    headers: { ...getAuthHeaders(), ...headers } 
  })
};

