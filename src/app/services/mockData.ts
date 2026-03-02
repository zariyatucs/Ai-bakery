// Mock data and API for development when backend is not available

export const mockUsers = new Map<string, any>();
export const mockProducts = new Map<string, any>();
export const mockOrders = new Map<string, any>();
export const mockDeliveries = new Map<string, any>();

// Generate mock ID
const generateId = () => `mock-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Initialize with some demo data
const initializeMockData = () => {
  // Create demo admin user
  const adminId = 'mock-admin-001';
  mockUsers.set('admin@aishraut.com', {
    id: adminId,
    email: 'admin@aishraut.com',
    name: 'Admin User',
    role: 'admin',
    createdAt: new Date().toISOString(),
  });

  // Create demo delivery user
  const deliveryId = 'mock-delivery-001';
  mockUsers.set('delivery@aishraut.com', {
    id: deliveryId,
    email: 'delivery@aishraut.com',
    name: 'Delivery Person',
    role: 'delivery',
    createdAt: new Date().toISOString(),
  });

  // Add some demo products
  const products = [
    {
      id: 'product-1',
      name: 'Butter Croissant',
      description: 'Flaky, buttery perfection baked fresh daily',
      price: 80,
      image: 'https://images.unsplash.com/photo-1737700087841-f2bc25eb0b10?w=400',
      availabilityStatus: 'Available',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'product-2',
      name: 'Chocolate Cake',
      description: 'Rich and decadent chocolate cake',
      price: 500,
      image: 'https://images.unsplash.com/photo-1607257882338-70f7dd2ae344?w=400',
      availabilityStatus: 'Available',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'product-3',
      name: 'Glazed Donuts',
      description: 'Sweet and colorful glazed donuts',
      price: 60,
      image: 'https://images.unsplash.com/photo-1670307335965-02cd42292094?w=400',
      availabilityStatus: 'Available',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  products.forEach(product => mockProducts.set(product.id, product));
};

// Initialize mock data
initializeMockData();

// Mock Auth API
export const mockAuthApi = {
  signup: async (email: string, password: string, name: string, role: 'admin' | 'delivery') => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay

    if (mockUsers.has(email)) {
      throw new Error('User with this email already exists');
    }

    const userId = generateId();
    const user = {
      id: userId,
      email,
      name,
      role,
      createdAt: new Date().toISOString(),
    };

    mockUsers.set(email, user);
    
    return {
      success: true,
      message: 'User created successfully',
      user: { id: userId, email, name, role }
    };
  },

  getCurrentUser: async (email: string) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const user = mockUsers.get(email);
    if (!user) {
      throw new Error('User not found');
    }

    return { user };
  },
};

// Mock Products API
export const mockProductsApi = {
  getAll: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return { products: Array.from(mockProducts.values()) };
  },

  getById: async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const product = mockProducts.get(id);
    if (!product) {
      throw new Error('Product not found');
    }
    return { product };
  },

  create: async (product: any) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const id = generateId();
    const newProduct = {
      ...product,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockProducts.set(id, newProduct);
    return { success: true, product: newProduct };
  },

  update: async (id: string, updates: any) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const product = mockProducts.get(id);
    if (!product) {
      throw new Error('Product not found');
    }
    const updatedProduct = {
      ...product,
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    };
    mockProducts.set(id, updatedProduct);
    return { success: true, product: updatedProduct };
  },

  delete: async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    if (!mockProducts.has(id)) {
      throw new Error('Product not found');
    }
    mockProducts.delete(id);
    return { success: true, message: 'Product deleted successfully' };
  },
};

// Mock Orders API
export const mockOrdersApi = {
  getAll: async (userRole?: string, userId?: string) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    let orders = Array.from(mockOrders.values());
    
    // Filter based on role (simplified)
    if (userRole === 'delivery' && userId) {
      const userDeliveries = Array.from(mockDeliveries.values())
        .filter((d: any) => d.deliveryPersonId === userId);
      const orderIds = userDeliveries.map((d: any) => d.orderId);
      orders = orders.filter((o: any) => orderIds.includes(o.id));
    }
    
    return { orders };
  },

  getById: async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const order = mockOrders.get(id);
    if (!order) {
      throw new Error('Order not found');
    }
    return { order };
  },

  create: async (order: any) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const id = generateId();
    const newOrder = {
      ...order,
      id,
      paymentStatus: 'Pending',
      orderStatus: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockOrders.set(id, newOrder);
    return { success: true, order: newOrder };
  },

  update: async (id: string, updates: any) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const order = mockOrders.get(id);
    if (!order) {
      throw new Error('Order not found');
    }
    const updatedOrder = {
      ...order,
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    };
    mockOrders.set(id, updatedOrder);
    return { success: true, order: updatedOrder };
  },
};

// Mock Delivery API
export const mockDeliveryApi = {
  getPersonnel: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const deliveryPersonnel = Array.from(mockUsers.values())
      .filter((u: any) => u.role === 'delivery');
    return { deliveryPersonnel };
  },

  assignDelivery: async (orderId: string, deliveryPersonId: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const order = mockOrders.get(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    const deliveryId = generateId();
    const delivery = {
      id: deliveryId,
      orderId,
      deliveryPersonId,
      deliveryStatus: 'Assigned',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    mockDeliveries.set(deliveryId, delivery);

    // Update order status
    const updatedOrder = { ...order, orderStatus: 'Assigned', updatedAt: new Date().toISOString() };
    mockOrders.set(orderId, updatedOrder);

    return { success: true, delivery };
  },

  updateStatus: async (deliveryId: string, deliveryStatus: string, userId: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const delivery = mockDeliveries.get(deliveryId);
    if (!delivery) {
      throw new Error('Delivery not found');
    }

    if (delivery.deliveryPersonId !== userId) {
      throw new Error('Forbidden: This delivery is not assigned to you');
    }

    const updatedDelivery = {
      ...delivery,
      deliveryStatus,
      updatedAt: new Date().toISOString(),
    };
    mockDeliveries.set(deliveryId, updatedDelivery);

    // Update order if delivered
    if (deliveryStatus === 'Delivered') {
      const order = mockOrders.get(delivery.orderId);
      if (order) {
        const updatedOrder = {
          ...order,
          orderStatus: 'Delivered',
          paymentStatus: 'Paid',
          updatedAt: new Date().toISOString(),
        };
        mockOrders.set(delivery.orderId, updatedOrder);
      }
    }

    return { success: true, delivery: updatedDelivery };
  },

  getMyDeliveries: async (userId: string) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const myDeliveries = Array.from(mockDeliveries.values())
      .filter((d: any) => d.deliveryPersonId === userId);

    const deliveriesWithOrders = myDeliveries.map((delivery: any) => ({
      ...delivery,
      order: mockOrders.get(delivery.orderId),
    }));

    return { deliveries: deliveriesWithOrders };
  },
};

// Mock Payment API
export const mockPaymentApi = {
  updateStatus: async (orderId: string, paymentStatus: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const order = mockOrders.get(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    const updatedOrder = {
      ...order,
      paymentStatus,
      updatedAt: new Date().toISOString(),
    };
    mockOrders.set(orderId, updatedOrder);

    return { success: true, order: updatedOrder };
  },
};

// Mock Analytics API
export const mockAnalyticsApi = {
  getDashboard: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const orders = Array.from(mockOrders.values());
    
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum: number, order: any) => {
      return sum + (order.paymentStatus === 'Paid' ? order.totalAmount : 0);
    }, 0);
    const pendingOrders = orders.filter((o: any) => o.orderStatus === 'Pending').length;
    const deliveredOrders = orders.filter((o: any) => o.orderStatus === 'Delivered').length;

    return {
      totalOrders,
      totalRevenue,
      pendingOrders,
      deliveredOrders,
      totalProducts: mockProducts.size,
      totalDeliveries: mockDeliveries.size,
    };
  },
};
