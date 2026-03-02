import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { createClient } from "npm:@supabase/supabase-js@2";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Initialize Supabase client for auth
const getSupabaseAdmin = () => {
  return createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );
};

const getSupabaseClient = () => {
  return createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
  );
};

// Utility function to generate unique IDs
const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Middleware to verify authentication
const requireAuth = async (c: any, next: any) => {
  const accessToken = c.req.header('Authorization')?.split(' ')[1];
  if (!accessToken || accessToken === 'null' || accessToken === 'undefined') {
    return c.json({ error: 'Unauthorized: No token provided' }, 401);
  }

  const supabase = getSupabaseClient();
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  
  if (!user || error) {
    console.log('Auth error:', error);
    return c.json({ error: 'Unauthorized: Invalid token' }, 401);
  }

  c.set('userId', user.id);
  c.set('userEmail', user.email);
  await next();
};

// Middleware to verify admin role
const requireAdmin = async (c: any, next: any) => {
  const userId = c.get('userId');
  const userKey = `user:${userId}`;
  const userData = await kv.get(userKey);
  
  if (!userData || userData.role !== 'admin') {
    return c.json({ error: 'Forbidden: Admin access required' }, 403);
  }

  await next();
};

// Health check endpoint
app.get("/make-server-2a0fd1a9/health", (c) => {
  return c.json({ status: "ok" });
});

// ==================== AUTH ENDPOINTS ====================

// Signup endpoint for Admin and Delivery Personnel
app.post("/make-server-2a0fd1a9/auth/signup", async (c) => {
  try {
    const { email, password, name, role } = await c.req.json();

    if (!email || !password || !name || !role) {
      return c.json({ error: 'Missing required fields: email, password, name, role' }, 400);
    }

    if (role !== 'admin' && role !== 'delivery') {
      return c.json({ error: 'Invalid role. Must be admin or delivery' }, 400);
    }

    const supabase = getSupabaseAdmin();
    
    // Create user in Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, role },
      email_confirm: true, // Automatically confirm email since email server isn't configured
    });

    if (error) {
      console.log('Signup error:', error);
      return c.json({ error: `Signup failed: ${error.message}` }, 400);
    }

    // Store user data in KV store
    const userId = data.user.id;
    const userKey = `user:${userId}`;
    await kv.set(userKey, {
      id: userId,
      email,
      name,
      role,
      createdAt: new Date().toISOString(),
    });

    // Create email mapping for quick lookup
    await kv.set(`user_email:${email}`, userId);

    return c.json({ 
      success: true, 
      message: 'User created successfully',
      user: { id: userId, email, name, role }
    });
  } catch (error) {
    console.log('Signup error:', error);
    return c.json({ error: `Signup error: ${error.message}` }, 500);
  }
});

// Sync Google OAuth user to KV store (called after Google sign in)
app.post("/make-server-2a0fd1a9/auth/sync-google-user", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const userEmail = c.get('userEmail');

    // Check if user already exists in KV store
    const existingUser = await kv.get(`user:${userId}`);
    
    if (!existingUser) {
      // First time Google sign in - create customer profile
      const userData = {
        id: userId,
        email: userEmail,
        name: userEmail.split('@')[0], // Use email prefix as default name
        role: 'customer',
        authProvider: 'google',
        createdAt: new Date().toISOString(),
      };

      await kv.set(`user:${userId}`, userData);
      await kv.set(`user_email:${userEmail}`, userId);

      return c.json({ 
        success: true, 
        user: userData,
        isNewUser: true 
      });
    }

    return c.json({ 
      success: true, 
      user: existingUser,
      isNewUser: false 
    });
  } catch (error) {
    console.log('Sync Google user error:', error);
    return c.json({ error: `Failed to sync user: ${error.message}` }, 500);
  }
});

// Get current user profile
app.get("/make-server-2a0fd1a9/auth/me", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const userEmail = c.get('userEmail');
    const userKey = `user:${userId}`;
    let userData = await kv.get(userKey);

    // If user doesn't exist in KV (Google OAuth user), create customer profile
    if (!userData) {
      userData = {
        id: userId,
        email: userEmail,
        name: userEmail.split('@')[0],
        role: 'customer',
        authProvider: 'google',
        createdAt: new Date().toISOString(),
      };
      
      await kv.set(userKey, userData);
      await kv.set(`user_email:${userEmail}`, userId);
    }

    return c.json({ user: userData });
  } catch (error) {
    console.log('Get user error:', error);
    return c.json({ error: `Failed to get user: ${error.message}` }, 500);
  }
});

// ==================== PRODUCT ENDPOINTS ====================

// Get all products
app.get("/make-server-2a0fd1a9/products", async (c) => {
  try {
    const products = await kv.getByPrefix('product:');
    return c.json({ products: products || [] });
  } catch (error) {
    console.log('Get products error:', error);
    return c.json({ error: `Failed to get products: ${error.message}` }, 500);
  }
});

// Get single product
app.get("/make-server-2a0fd1a9/products/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const product = await kv.get(`product:${id}`);
    
    if (!product) {
      return c.json({ error: 'Product not found' }, 404);
    }

    return c.json({ product });
  } catch (error) {
    console.log('Get product error:', error);
    return c.json({ error: `Failed to get product: ${error.message}` }, 500);
  }
});

// Create product (Admin only)
app.post("/make-server-2a0fd1a9/products", requireAuth, requireAdmin, async (c) => {
  try {
    const { name, description, price, image, availabilityStatus } = await c.req.json();

    if (!name || !price) {
      return c.json({ error: 'Missing required fields: name, price' }, 400);
    }

    const productId = generateId();
    const product = {
      id: productId,
      name,
      description: description || '',
      price: parseFloat(price),
      image: image || '',
      availabilityStatus: availabilityStatus || 'Available',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`product:${productId}`, product);

    return c.json({ success: true, product });
  } catch (error) {
    console.log('Create product error:', error);
    return c.json({ error: `Failed to create product: ${error.message}` }, 500);
  }
});

// Update product (Admin only)
app.put("/make-server-2a0fd1a9/products/:id", requireAuth, requireAdmin, async (c) => {
  try {
    const id = c.req.param('id');
    const updates = await c.req.json();

    const productKey = `product:${id}`;
    const existingProduct = await kv.get(productKey);

    if (!existingProduct) {
      return c.json({ error: 'Product not found' }, 404);
    }

    const updatedProduct = {
      ...existingProduct,
      ...updates,
      id, // Ensure ID doesn't change
      updatedAt: new Date().toISOString(),
    };

    await kv.set(productKey, updatedProduct);

    return c.json({ success: true, product: updatedProduct });
  } catch (error) {
    console.log('Update product error:', error);
    return c.json({ error: `Failed to update product: ${error.message}` }, 500);
  }
});

// Delete product (Admin only)
app.delete("/make-server-2a0fd1a9/products/:id", requireAuth, requireAdmin, async (c) => {
  try {
    const id = c.req.param('id');
    const productKey = `product:${id}`;
    const product = await kv.get(productKey);

    if (!product) {
      return c.json({ error: 'Product not found' }, 404);
    }

    await kv.del(productKey);

    return c.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.log('Delete product error:', error);
    return c.json({ error: `Failed to delete product: ${error.message}` }, 500);
  }
});

// ==================== ORDER ENDPOINTS ====================

// Get all orders (Admin and Delivery)
app.get("/make-server-2a0fd1a9/orders", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const userData = await kv.get(`user:${userId}`);
    
    if (!userData) {
      return c.json({ error: 'User not found' }, 404);
    }

    const allOrders = await kv.getByPrefix('order:');

    // Filter orders based on role
    let orders = allOrders || [];
    
    if (userData.role === 'delivery') {
      // Delivery personnel see only their assigned orders
      const deliveries = await kv.getByPrefix('delivery:');
      const assignedOrderIds = (deliveries || [])
        .filter((d: any) => d.deliveryPersonId === userId)
        .map((d: any) => d.orderId);
      
      orders = orders.filter((order: any) => assignedOrderIds.includes(order.id));
    }

    return c.json({ orders });
  } catch (error) {
    console.log('Get orders error:', error);
    return c.json({ error: `Failed to get orders: ${error.message}` }, 500);
  }
});

// Get single order
app.get("/make-server-2a0fd1a9/orders/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const order = await kv.get(`order:${id}`);
    
    if (!order) {
      return c.json({ error: 'Order not found' }, 404);
    }

    return c.json({ order });
  } catch (error) {
    console.log('Get order error:', error);
    return c.json({ error: `Failed to get order: ${error.message}` }, 500);
  }
});

// Create order (Customer - no auth required)
app.post("/make-server-2a0fd1a9/orders", async (c) => {
  try {
    const { 
      customerName, 
      phoneNumber, 
      address, 
      latitude, 
      longitude,
      items,
      totalAmount,
      paymentMethod
    } = await c.req.json();

    if (!customerName || !phoneNumber || !address || !items || items.length === 0) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const orderId = generateId();
    const order = {
      id: orderId,
      customerName,
      phoneNumber,
      address,
      latitude: latitude || null,
      longitude: longitude || null,
      items,
      totalAmount: parseFloat(totalAmount),
      paymentMethod: paymentMethod || 'online',
      paymentStatus: 'Pending',
      orderStatus: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`order:${orderId}`, order);

    return c.json({ success: true, order });
  } catch (error) {
    console.log('Create order error:', error);
    return c.json({ error: `Failed to create order: ${error.message}` }, 500);
  }
});

// Update order status (Admin only)
app.put("/make-server-2a0fd1a9/orders/:id", requireAuth, requireAdmin, async (c) => {
  try {
    const id = c.req.param('id');
    const updates = await c.req.json();

    const orderKey = `order:${id}`;
    const existingOrder = await kv.get(orderKey);

    if (!existingOrder) {
      return c.json({ error: 'Order not found' }, 404);
    }

    const updatedOrder = {
      ...existingOrder,
      ...updates,
      id, // Ensure ID doesn't change
      updatedAt: new Date().toISOString(),
    };

    await kv.set(orderKey, updatedOrder);

    return c.json({ success: true, order: updatedOrder });
  } catch (error) {
    console.log('Update order error:', error);
    return c.json({ error: `Failed to update order: ${error.message}` }, 500);
  }
});

// ==================== DELIVERY ENDPOINTS ====================

// Get all delivery personnel (Admin only)
app.get("/make-server-2a0fd1a9/delivery-personnel", requireAuth, requireAdmin, async (c) => {
  try {
    const allUsers = await kv.getByPrefix('user:');
    const deliveryPersonnel = (allUsers || []).filter((user: any) => user.role === 'delivery');

    return c.json({ deliveryPersonnel });
  } catch (error) {
    console.log('Get delivery personnel error:', error);
    return c.json({ error: `Failed to get delivery personnel: ${error.message}` }, 500);
  }
});

// Assign delivery (Admin only)
app.post("/make-server-2a0fd1a9/deliveries", requireAuth, requireAdmin, async (c) => {
  try {
    const { orderId, deliveryPersonId } = await c.req.json();

    if (!orderId || !deliveryPersonId) {
      return c.json({ error: 'Missing required fields: orderId, deliveryPersonId' }, 400);
    }

    // Verify order exists
    const order = await kv.get(`order:${orderId}`);
    if (!order) {
      return c.json({ error: 'Order not found' }, 404);
    }

    // Verify delivery person exists
    const deliveryPerson = await kv.get(`user:${deliveryPersonId}`);
    if (!deliveryPerson || deliveryPerson.role !== 'delivery') {
      return c.json({ error: 'Delivery person not found' }, 404);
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

    await kv.set(`delivery:${deliveryId}`, delivery);

    // Update order status
    await kv.set(`order:${orderId}`, {
      ...order,
      orderStatus: 'Assigned',
      updatedAt: new Date().toISOString(),
    });

    return c.json({ success: true, delivery });
  } catch (error) {
    console.log('Assign delivery error:', error);
    return c.json({ error: `Failed to assign delivery: ${error.message}` }, 500);
  }
});

// Update delivery status (Delivery Personnel)
app.put("/make-server-2a0fd1a9/deliveries/:id", requireAuth, async (c) => {
  try {
    const id = c.req.param('id');
    const { deliveryStatus } = await c.req.json();
    const userId = c.get('userId');

    const deliveryKey = `delivery:${id}`;
    const delivery = await kv.get(deliveryKey);

    if (!delivery) {
      return c.json({ error: 'Delivery not found' }, 404);
    }

    // Verify this delivery belongs to the authenticated user
    if (delivery.deliveryPersonId !== userId) {
      return c.json({ error: 'Forbidden: This delivery is not assigned to you' }, 403);
    }

    const updatedDelivery = {
      ...delivery,
      deliveryStatus,
      updatedAt: new Date().toISOString(),
    };

    await kv.set(deliveryKey, updatedDelivery);

    // Update order status if delivered
    if (deliveryStatus === 'Delivered') {
      const order = await kv.get(`order:${delivery.orderId}`);
      if (order) {
        await kv.set(`order:${delivery.orderId}`, {
          ...order,
          orderStatus: 'Delivered',
          paymentStatus: 'Paid',
          updatedAt: new Date().toISOString(),
        });
      }
    }

    return c.json({ success: true, delivery: updatedDelivery });
  } catch (error) {
    console.log('Update delivery error:', error);
    return c.json({ error: `Failed to update delivery: ${error.message}` }, 500);
  }
});

// Get deliveries for current user
app.get("/make-server-2a0fd1a9/my-deliveries", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const allDeliveries = await kv.getByPrefix('delivery:');
    
    const myDeliveries = (allDeliveries || []).filter((d: any) => d.deliveryPersonId === userId);

    // Fetch order details for each delivery
    const deliveriesWithOrders = await Promise.all(
      myDeliveries.map(async (delivery: any) => {
        const order = await kv.get(`order:${delivery.orderId}`);
        return {
          ...delivery,
          order,
        };
      })
    );

    return c.json({ deliveries: deliveriesWithOrders });
  } catch (error) {
    console.log('Get my deliveries error:', error);
    return c.json({ error: `Failed to get deliveries: ${error.message}` }, 500);
  }
});

// ==================== PAYMENT ENDPOINTS ====================

// Update payment status (Admin or after payment gateway callback)
app.post("/make-server-2a0fd1a9/payments/update", async (c) => {
  try {
    const { orderId, paymentStatus } = await c.req.json();

    if (!orderId || !paymentStatus) {
      return c.json({ error: 'Missing required fields: orderId, paymentStatus' }, 400);
    }

    const orderKey = `order:${orderId}`;
    const order = await kv.get(orderKey);

    if (!order) {
      return c.json({ error: 'Order not found' }, 404);
    }

    const updatedOrder = {
      ...order,
      paymentStatus,
      updatedAt: new Date().toISOString(),
    };

    await kv.set(orderKey, updatedOrder);

    return c.json({ success: true, order: updatedOrder });
  } catch (error) {
    console.log('Update payment error:', error);
    return c.json({ error: `Failed to update payment: ${error.message}` }, 500);
  }
});

// ==================== ANALYTICS ENDPOINTS ====================

// Get dashboard statistics (Admin only)
app.get("/make-server-2a0fd1a9/analytics/dashboard", requireAuth, requireAdmin, async (c) => {
  try {
    const orders = await kv.getByPrefix('order:') || [];
    const products = await kv.getByPrefix('product:') || [];
    const deliveries = await kv.getByPrefix('delivery:') || [];

    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum: number, order: any) => {
      return sum + (order.paymentStatus === 'Paid' ? order.totalAmount : 0);
    }, 0);
    const pendingOrders = orders.filter((o: any) => o.orderStatus === 'Pending').length;
    const deliveredOrders = orders.filter((o: any) => o.orderStatus === 'Delivered').length;

    return c.json({
      totalOrders,
      totalRevenue,
      pendingOrders,
      deliveredOrders,
      totalProducts: products.length,
      totalDeliveries: deliveries.length,
    });
  } catch (error) {
    console.log('Get analytics error:', error);
    return c.json({ error: `Failed to get analytics: ${error.message}` }, 500);
  }
});

// ==================== USER MANAGEMENT ENDPOINTS ====================

// Get all users (Admin only)
app.get("/make-server-2a0fd1a9/users", requireAuth, requireAdmin, async (c) => {
  try {
    const allUsers = await kv.getByPrefix('user:') || [];
    return c.json({ users: allUsers });
  } catch (error) {
    console.log('Get users error:', error);
    return c.json({ error: `Failed to get users: ${error.message}` }, 500);
  }
});

// Get user by ID (Admin only)
app.get("/make-server-2a0fd1a9/users/:id", requireAuth, requireAdmin, async (c) => {
  try {
    const id = c.req.param('id');
    const user = await kv.get(`user:${id}`);
    
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    return c.json({ user });
  } catch (error) {
    console.log('Get user error:', error);
    return c.json({ error: `Failed to get user: ${error.message}` }, 500);
  }
});

// Update user (Admin only)
app.put("/make-server-2a0fd1a9/users/:id", requireAuth, requireAdmin, async (c) => {
  try {
    const id = c.req.param('id');
    const updates = await c.req.json();

    const userKey = `user:${id}`;
    const existingUser = await kv.get(userKey);

    if (!existingUser) {
      return c.json({ error: 'User not found' }, 404);
    }

    const updatedUser = {
      ...existingUser,
      ...updates,
      id, // Ensure ID doesn't change
      updatedAt: new Date().toISOString(),
    };

    await kv.set(userKey, updatedUser);

    return c.json({ success: true, user: updatedUser });
  } catch (error) {
    console.log('Update user error:', error);
    return c.json({ error: `Failed to update user: ${error.message}` }, 500);
  }
});

// ==================== ANNOUNCEMENTS ENDPOINTS ====================

// Get all announcements
app.get("/make-server-2a0fd1a9/announcements", async (c) => {
  try {
    const announcements = await kv.getByPrefix('announcement:') || [];
    // Sort by createdAt descending
    announcements.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return c.json({ announcements });
  } catch (error) {
    console.log('Get announcements error:', error);
    return c.json({ error: `Failed to get announcements: ${error.message}` }, 500);
  }
});

// Create announcement (Admin only)
app.post("/make-server-2a0fd1a9/announcements", requireAuth, requireAdmin, async (c) => {
  try {
    const { title, message } = await c.req.json();

    if (!title || !message) {
      return c.json({ error: 'Missing required fields: title, message' }, 400);
    }

    const announcementId = generateId();
    const announcement = {
      id: announcementId,
      title,
      message,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`announcement:${announcementId}`, announcement);

    return c.json({ success: true, announcement });
  } catch (error) {
    console.log('Create announcement error:', error);
    return c.json({ error: `Failed to create announcement: ${error.message}` }, 500);
  }
});

// Delete announcement (Admin only)
app.delete("/make-server-2a0fd1a9/announcements/:id", requireAuth, requireAdmin, async (c) => {
  try {
    const id = c.req.param('id');
    const announcementKey = `announcement:${id}`;
    const announcement = await kv.get(announcementKey);

    if (!announcement) {
      return c.json({ error: 'Announcement not found' }, 404);
    }

    await kv.del(announcementKey);

    return c.json({ success: true, message: 'Announcement deleted successfully' });
  } catch (error) {
    console.log('Delete announcement error:', error);
    return c.json({ error: `Failed to delete announcement: ${error.message}` }, 500);
  }
});

// ==================== CHAT ENDPOINTS ====================

// Get chat messages for an order
app.get("/make-server-2a0fd1a9/chat/:orderId", requireAuth, async (c) => {
  try {
    const orderId = c.req.param('orderId');
    const messages = await kv.getByPrefix(`chat:${orderId}:`) || [];
    
    // Sort by timestamp
    messages.sort((a: any, b: any) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    return c.json({ messages });
  } catch (error) {
    console.log('Get chat messages error:', error);
    return c.json({ error: `Failed to get chat messages: ${error.message}` }, 500);
  }
});

// Send chat message
app.post("/make-server-2a0fd1a9/chat/:orderId", requireAuth, async (c) => {
  try {
    const orderId = c.req.param('orderId');
    const { message, senderRole } = await c.req.json();
    const userId = c.get('userId');
    const userEmail = c.get('userEmail');

    if (!message || !senderRole) {
      return c.json({ error: 'Missing required fields: message, senderRole' }, 400);
    }

    const messageId = generateId();
    const chatMessage = {
      id: messageId,
      orderId,
      senderId: userId,
      senderEmail: userEmail,
      senderRole,
      message,
      timestamp: new Date().toISOString(),
    };

    await kv.set(`chat:${orderId}:${messageId}`, chatMessage);

    return c.json({ success: true, message: chatMessage });
  } catch (error) {
    console.log('Send chat message error:', error);
    return c.json({ error: `Failed to send message: ${error.message}` }, 500);
  }
});

// ==================== IMAGE UPLOAD ENDPOINT ====================

// Upload product image to Supabase Storage (Admin only)
app.post("/make-server-2a0fd1a9/upload-image", requireAuth, requireAdmin, async (c) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return c.json({ error: 'No file provided' }, 400);
    }

    const supabase = getSupabaseAdmin();
    const bucketName = 'make-2a0fd1a9-products';

    // Ensure bucket exists
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
    
    if (!bucketExists) {
      await supabase.storage.createBucket(bucketName, {
        public: true, // Make bucket public so images can be accessed
      });
    }

    // Generate unique filename
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`;

    // Convert file to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      console.log('Upload error:', error);
      return c.json({ error: `Upload failed: ${error.message}` }, 500);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucketName)
      .getPublicUrl(fileName);

    return c.json({ 
      success: true, 
      imageUrl: publicUrl,
      fileName 
    });
  } catch (error) {
    console.log('Image upload error:', error);
    return c.json({ error: `Failed to upload image: ${error.message}` }, 500);
  }
});

Deno.serve(app.fetch);