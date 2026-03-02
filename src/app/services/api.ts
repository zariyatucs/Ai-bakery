import { projectId, publicAnonKey } from '/utils/supabase/info';
import {
  mockAuthApi,
  mockProductsApi,
  mockOrdersApi,
  mockDeliveryApi,
  mockPaymentApi,
  mockAnalyticsApi,
  mockUsers,
} from './mockData';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-2a0fd1a9`;

// Track if we're in mock mode
let useMockMode = false;
let mockModeChecked = false;

// Check if backend is available
export const checkBackendAvailability = async (): Promise<boolean> => {
  if (mockModeChecked && useMockMode) {
    return false;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`
      },
      signal: AbortSignal.timeout(5000), // 5 second timeout
    });
    
    mockModeChecked = true;
    useMockMode = !response.ok;
    return response.ok;
  } catch (error) {
    console.warn('Backend not available, switching to mock mode');
    mockModeChecked = true;
    useMockMode = true;
    return false;
  }
};

// Get auth token from localStorage
const getAuthToken = (): string | null => {
  return localStorage.getItem('authToken');
};

// Get current user email from localStorage (for mock mode)
const getCurrentUserEmail = (): string | null => {
  return localStorage.getItem('userEmail');
};

// Make authenticated API request
const apiRequest = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<any> => {
  // Check if we should use mock mode
  if (!mockModeChecked) {
    await checkBackendAvailability();
  }

  if (useMockMode) {
    console.log(`[MOCK MODE] API request to: ${endpoint}`);
    // Return mock response based on endpoint
    throw new Error('Mock mode - use specific mock API methods');
  }

  const token = getAuthToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token || publicAnonKey}`,
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(`API Error at ${endpoint}:`, data);
      throw new Error(data.error || `API request failed: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error(`API request error at ${endpoint}:`, error);
    
    // If fetch fails, switch to mock mode
    if (error instanceof TypeError && error.message.includes('fetch')) {
      useMockMode = true;
      console.warn('Switching to mock mode due to fetch error');
    }
    
    throw error;
  }
};

// Check if in mock mode
export const isMockMode = () => useMockMode;

// Force mock mode (for testing)
export const setMockMode = (enabled: boolean) => {
  useMockMode = enabled;
  mockModeChecked = true;
};

// ==================== AUTH API ====================

export const authApi = {
  signup: async (email: string, password: string, name: string, role: 'admin' | 'delivery') => {
    if (!mockModeChecked) await checkBackendAvailability();
    
    if (useMockMode) {
      return mockAuthApi.signup(email, password, name, role);
    }
    
    return apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, role }),
    });
  },

  getCurrentUser: async () => {
    if (!mockModeChecked) await checkBackendAvailability();
    
    if (useMockMode) {
      const email = getCurrentUserEmail();
      if (!email) throw new Error('No user logged in');
      return mockAuthApi.getCurrentUser(email);
    }
    
    return apiRequest('/auth/me');
  },
};

// ==================== PRODUCTS API ====================

export const productsApi = {
  getAll: async () => {
    if (!mockModeChecked) await checkBackendAvailability();
    if (useMockMode) return mockProductsApi.getAll();
    return apiRequest('/products');
  },

  getById: async (id: string) => {
    if (!mockModeChecked) await checkBackendAvailability();
    if (useMockMode) return mockProductsApi.getById(id);
    return apiRequest(`/products/${id}`);
  },

  create: async (product: {
    name: string;
    description: string;
    price: number;
    image: string;
    availabilityStatus: string;
  }) => {
    if (!mockModeChecked) await checkBackendAvailability();
    if (useMockMode) return mockProductsApi.create(product);
    return apiRequest('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
  },

  update: async (id: string, updates: Partial<any>) => {
    if (!mockModeChecked) await checkBackendAvailability();
    if (useMockMode) return mockProductsApi.update(id, updates);
    return apiRequest(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  delete: async (id: string) => {
    if (!mockModeChecked) await checkBackendAvailability();
    if (useMockMode) return mockProductsApi.delete(id);
    return apiRequest(`/products/${id}`, {
      method: 'DELETE',
    });
  },
};

// ==================== ORDERS API ====================

export const ordersApi = {
  getAll: async () => {
    if (!mockModeChecked) await checkBackendAvailability();
    if (useMockMode) {
      const email = getCurrentUserEmail();
      const user = email ? mockUsers.get(email) : null;
      return mockOrdersApi.getAll(user?.role, user?.id);
    }
    return apiRequest('/orders');
  },

  getById: async (id: string) => {
    if (!mockModeChecked) await checkBackendAvailability();
    if (useMockMode) return mockOrdersApi.getById(id);
    return apiRequest(`/orders/${id}`);
  },

  create: async (order: {
    customerName: string;
    phoneNumber: string;
    address: string;
    latitude?: number;
    longitude?: number;
    items: any[];
    totalAmount: number;
    paymentMethod: string;
  }) => {
    if (!mockModeChecked) await checkBackendAvailability();
    if (useMockMode) return mockOrdersApi.create(order);
    return apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    });
  },

  update: async (id: string, updates: Partial<any>) => {
    if (!mockModeChecked) await checkBackendAvailability();
    if (useMockMode) return mockOrdersApi.update(id, updates);
    return apiRequest(`/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },
};

// ==================== DELIVERY API ====================

export const deliveryApi = {
  getPersonnel: async () => {
    if (!mockModeChecked) await checkBackendAvailability();
    if (useMockMode) return mockDeliveryApi.getPersonnel();
    return apiRequest('/delivery-personnel');
  },

  assignDelivery: async (orderId: string, deliveryPersonId: string) => {
    if (!mockModeChecked) await checkBackendAvailability();
    if (useMockMode) return mockDeliveryApi.assignDelivery(orderId, deliveryPersonId);
    return apiRequest('/deliveries', {
      method: 'POST',
      body: JSON.stringify({ orderId, deliveryPersonId }),
    });
  },

  updateStatus: async (deliveryId: string, deliveryStatus: string) => {
    if (!mockModeChecked) await checkBackendAvailability();
    if (useMockMode) {
      const email = getCurrentUserEmail();
      const user = email ? mockUsers.get(email) : null;
      if (!user) throw new Error('User not found');
      return mockDeliveryApi.updateStatus(deliveryId, deliveryStatus, user.id);
    }
    return apiRequest(`/deliveries/${deliveryId}`, {
      method: 'PUT',
      body: JSON.stringify({ deliveryStatus }),
    });
  },

  getMyDeliveries: async () => {
    if (!mockModeChecked) await checkBackendAvailability();
    if (useMockMode) {
      const email = getCurrentUserEmail();
      const user = email ? mockUsers.get(email) : null;
      if (!user) throw new Error('User not found');
      return mockDeliveryApi.getMyDeliveries(user.id);
    }
    return apiRequest('/my-deliveries');
  },
};

// ==================== PAYMENT API ====================

export const paymentApi = {
  updateStatus: async (orderId: string, paymentStatus: string) => {
    if (!mockModeChecked) await checkBackendAvailability();
    if (useMockMode) return mockPaymentApi.updateStatus(orderId, paymentStatus);
    return apiRequest('/payments/update', {
      method: 'POST',
      body: JSON.stringify({ orderId, paymentStatus }),
    });
  },
};

// ==================== ANALYTICS API ====================

export const analyticsApi = {
  getDashboard: async () => {
    if (!mockModeChecked) await checkBackendAvailability();
    if (useMockMode) return mockAnalyticsApi.getDashboard();
    return apiRequest('/analytics/dashboard');
  },
};