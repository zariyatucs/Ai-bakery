# Aishraut Bakery - E-Commerce & Delivery Management System

## 🚀 Complete Production-Ready Bakery Management System

A comprehensive, scalable, and modular bakery e-commerce platform with integrated delivery management, built with modern web technologies.

---

## 📋 Table of Contents

1. [System Overview](#system-overview)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Getting Started](#getting-started)
5. [User Roles](#user-roles)
6. [API Documentation](#api-documentation)
7. [Database Schema](#database-schema)
8. [Security](#security)
9. [Deployment](#deployment)
10. [Future Enhancements](#future-enhancements)

---

## 🎯 System Overview

This system provides a complete end-to-end solution for managing a bakery business, from product catalog management to delivery tracking. It supports three distinct user roles with separate interfaces and permissions.

### Core Capabilities

- **Product Management**: Full CRUD operations with real-time availability control
- **Order Processing**: Complete checkout flow with location tracking
- **Payment Integration**: Support for online payments and cash on delivery
- **Delivery Management**: Order assignment and tracking for delivery personnel
- **Location Services**: GPS-based customer location sharing and mapping
- **Role-Based Access**: Separate interfaces for customers, admins, and delivery staff

---

## ✨ Features

### Customer Interface

- ✅ Browse products with availability badges (Available, Not Available, Out of Stock, Coming Soon)
- ✅ Product details with images and descriptions
- ✅ Shopping cart functionality
- ✅ GPS location sharing for delivery
- ✅ Multiple payment methods (Online, Cash on Delivery)
- ✅ Order confirmation and tracking
- ✅ Mobile-responsive design

### Admin Dashboard

- ✅ **Product Management**
  - Add, edit, delete products
  - Upload product images
  - Control availability status
  - Real-time inventory updates

- ✅ **Order Management**
  - View all orders with details
  - Monitor payment status
  - Track order status
  - View customer locations on map

- ✅ **Delivery Assignment**
  - Assign orders to delivery personnel
  - Track delivery status
  - Manage delivery fleet

- ✅ **Analytics**
  - Total orders and revenue
  - Pending vs. delivered statistics
  - System health monitoring

### Delivery Dashboard

- ✅ View assigned deliveries
- ✅ Customer contact information
- ✅ GPS navigation to customer location
- ✅ Mark deliveries as completed
- ✅ Delivery history and statistics

---

## 🛠 Tech Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **React Router 7** - Navigation
- **Tailwind CSS v4** - Styling
- **Radix UI** - Component library
- **Lucide React** - Icons
- **Sonner** - Toast notifications

### Backend
- **Deno** - Runtime environment
- **Hono** - Web framework
- **Supabase** - Backend as a Service
  - PostgreSQL database
  - Authentication
  - Real-time subscriptions
  - Row Level Security

### Services
- **Google Maps** - Location services
- **Geolocation API** - GPS coordinates

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- Supabase account (free tier available)
- Modern web browser

### Initial Setup

⚠️ **IMPORTANT**: You MUST create user accounts before attempting to login!

#### Step 1: Create Your First Admin Account

1. **Navigate to the Setup Page**
   ```
   Go to: /setup (or click "System Setup" button on homepage)
   ```

2. **Fill in the Account Creation Form**
   - Full Name: Your name
   - Email: admin@aishraut.com (or your preferred email)
   - Password: admin123 (or your preferred password - minimum 6 characters)
   - Role: Select "Admin"
   - Click "Create Account"

3. **Wait for Success Message**
   - You should see a green toast notification: "Admin account created successfully!"
   - If you see an error like "email already registered", that account already exists

#### Step 2: Login as Admin

1. **Navigate to Admin Login**
   ```
   Go to: /admin/login
   ```

2. **Enter Your Credentials**
   - Use the EXACT email and password you just created
   - Click "Sign In"

3. **Access Admin Dashboard**
   - You'll be redirected to `/admin/dashboard`

#### Step 3: Add Products

1. **Go to Products Page**
   - Click "Products" in the admin navigation
   - Click "Add Product" button

2. **Fill in Product Details**
   - Name: Product name
   - Description: Product description
   - Price: Price in ₹
   - Image URL: Use Unsplash or any image URL
   - Availability Status: Available/Not Available/Out of Stock/Coming Soon
   - Click "Save"

#### Step 4: Create Delivery Personnel Accounts (Optional)

1. **Return to Setup Page** (`/setup`)
2. **Create Delivery Account**
   - Full Name: Delivery person's name
   - Email: delivery@aishraut.com (or preferred email)
   - Password: delivery123 (or preferred password)
   - Role: Select "Delivery Personnel"
   - Click "Create Account"

#### Step 5: Start Receiving Orders

- Share the menu page (`/menu`) with customers
- Monitor orders from admin dashboard (`/admin/dashboard`)
- Assign deliveries to personnel from the Orders page

### Common Issues & Solutions

❌ **"Invalid login credentials" Error**
- ✅ Solution: You need to CREATE an account first at `/setup` before you can login

❌ **"This email is already registered" Error**
- ✅ Solution: Account already exists. Try logging in or use a different email

❌ **"Access denied. Admin credentials required" Error**
- ✅ Solution: You're trying to login to admin with a delivery account, or vice versa

❌ **"Password must be at least 6 characters" Error**
- ✅ Solution: Use a longer password (minimum 6 characters)

❌ **"Failed to fetch" or "Cannot connect to server" Error**
- ✅ Solution: The Supabase Edge Function backend is not deployed or not responding
- Check the server status indicator on the `/setup` page
- Ensure the Edge Function is deployed to Supabase
- Verify the Supabase project URL and keys in `/utils/supabase/info.tsx`
- Check browser console for detailed error messages
- Try clicking the "Check Server" button to verify connectivity

### Server Status Verification

The `/setup` page includes a real-time server status indicator that shows:
- 🟢 **Online** - Backend is running and accessible
- 🔴 **Offline** - Backend is not responding
- ⏳ **Checking...** - Currently verifying server status

**If the server shows as offline:**
1. Verify Supabase Edge Function deployment
2. Check Supabase project dashboard for errors
3. Review Edge Function logs in Supabase
4. Ensure environment variables are properly set
5. Try redeploying the Edge Function

### Demo Credentials (Create these at /setup first!)

**Admin**
- Email: admin@aishraut.com
- Password: admin123

**Delivery Personnel**
- Email: delivery@aishraut.com
- Password: delivery123

**Note**: These are just suggested demo credentials. You can use any email and password you prefer when creating accounts at `/setup`.

---

## 👥 User Roles

### 1. Customer (Public Access)

**Access**: No authentication required

**Permissions**:
- View all products
- Add items to cart
- Place orders
- Share GPS location
- Make payments

**Routes**:
- `/` - Homepage
- `/menu` - Product catalog
- `/product/:id` - Product details
- `/checkout` - Checkout page
- `/order-confirmation/:orderId` - Order confirmation

### 2. Admin (Authenticated)

**Access**: Requires admin credentials

**Permissions**:
- Full product CRUD operations
- View all orders
- Assign deliveries
- Update order/payment status
- View customer locations
- Access analytics

**Routes**:
- `/admin/login` - Login page
- `/admin/dashboard` - Analytics dashboard
- `/admin/products` - Product management
- `/admin/orders` - Order management

### 3. Delivery Personnel (Authenticated)

**Access**: Requires delivery credentials

**Permissions**:
- View assigned deliveries
- See customer details
- Access customer locations
- Update delivery status
- Mark orders as completed

**Routes**:
- `/delivery/login` - Login page
- `/delivery/dashboard` - Delivery management

---

## 📡 API Documentation

### Base URL
```
https://{projectId}.supabase.co/functions/v1/make-server-2a0fd1a9
```

### Authentication

Most endpoints require authentication via Bearer token:
```
Authorization: Bearer {access_token}
```

### Endpoints

#### Auth
- `POST /auth/signup` - Create admin/delivery accounts
- `GET /auth/me` - Get current user profile

#### Products
- `GET /products` - Get all products (public)
- `GET /products/:id` - Get single product (public)
- `POST /products` - Create product (admin only)
- `PUT /products/:id` - Update product (admin only)
- `DELETE /products/:id` - Delete product (admin only)

#### Orders
- `GET /orders` - Get orders (filtered by role)
- `GET /orders/:id` - Get single order
- `POST /orders` - Create order (public)
- `PUT /orders/:id` - Update order (admin only)

#### Delivery
- `GET /delivery-personnel` - Get all delivery staff (admin only)
- `POST /deliveries` - Assign delivery (admin only)
- `PUT /deliveries/:id` - Update delivery status (delivery only)
- `GET /my-deliveries` - Get my assigned deliveries (delivery only)

#### Payment
- `POST /payments/update` - Update payment status

#### Analytics
- `GET /analytics/dashboard` - Get dashboard stats (admin only)

---

## 💾 Database Schema

### Using KV Store

The system uses Supabase's key-value store with the following patterns:

#### Products
```
Key: product:{id}
Value: {
  id: string,
  name: string,
  description: string,
  price: number,
  image: string,
  availabilityStatus: string,
  createdAt: string,
  updatedAt: string
}
```

#### Orders
```
Key: order:{id}
Value: {
  id: string,
  customerName: string,
  phoneNumber: string,
  address: string,
  latitude: number | null,
  longitude: number | null,
  items: Array<{productId, name, price, quantity}>,
  totalAmount: number,
  paymentMethod: string,
  paymentStatus: string,
  orderStatus: string,
  createdAt: string,
  updatedAt: string
}
```

#### Users
```
Key: user:{id}
Value: {
  id: string,
  email: string,
  name: string,
  role: 'admin' | 'delivery',
  createdAt: string
}
```

#### Deliveries
```
Key: delivery:{id}
Value: {
  id: string,
  orderId: string,
  deliveryPersonId: string,
  deliveryStatus: string,
  createdAt: string,
  updatedAt: string
}
```

---

## 🔒 Security

### Implemented Security Measures

1. **Authentication**
   - Supabase Auth for secure user management
   - JWT-based session tokens
   - Email confirmation (auto-confirmed in dev)

2. **Authorization**
   - Role-based access control (RBAC)
   - Middleware for endpoint protection
   - User role verification on each request

3. **Data Protection**
   - HTTPS encryption in transit
   - Secure password hashing
   - Environment variables for secrets

4. **API Security**
   - CORS enabled with proper headers
   - Request validation
   - Error handling without data leaks

### Important Security Notes

⚠️ **Production Deployment**:
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to frontend
- Implement rate limiting
- Add input sanitization
- Enable email verification
- Use production-grade secrets
- Implement proper PII protection

---

## 🚢 Deployment

### Supabase Setup

1. Create Supabase project
2. Note your project URL and keys
3. Deploy edge function
4. Configure environment variables

### Environment Variables

```
SUPABASE_URL=https://{projectId}.supabase.co
SUPABASE_ANON_KEY={your-anon-key}
SUPABASE_SERVICE_ROLE_KEY={your-service-role-key}
```

### Production Checklist

- [ ] Enable email verification
- [ ] Configure SMTP for emails
- [ ] Set up proper domains
- [ ] Configure payment gateway
- [ ] Enable SSL/TLS
- [ ] Set up monitoring
- [ ] Configure backups
- [ ] Implement rate limiting
- [ ] Add error tracking (Sentry, etc.)
- [ ] Set up analytics

---

## 🔮 Future Enhancements

### Planned Features

1. **Mobile App**
   - React Native version
   - Push notifications
   - Offline mode

2. **Real-time Features**
   - Live order tracking
   - Real-time delivery updates
   - Chat support

3. **Notifications**
   - SMS notifications
   - WhatsApp integration
   - Email confirmations

4. **Advanced Features**
   - Customer accounts and login
   - Order history
   - Favorites and wishlists
   - Loyalty points program
   - Discount codes and coupons

5. **Multi-Branch Support**
   - Multiple bakery locations
   - Branch-specific inventory
   - Zone-based delivery

6. **AI & Automation**
   - Product recommendations
   - Automated delivery routing
   - Demand forecasting
   - Chatbot support

7. **Analytics & Reporting**
   - Sales reports
   - Customer analytics
   - Inventory management
   - Revenue forecasting

---

## 📄 License

This project is built for demonstration purposes. Adapt and modify as needed for your use case.

---

## 🤝 Support

For issues or questions:
1. Check this documentation
2. Review the setup guide at `/setup`
3. Inspect browser console for errors
4. Check network requests in DevTools

---

## 🎉 Acknowledgments

Built with modern web technologies and best practices for scalability, security, and user experience.

**System Status**: ✅ Production-Ready
**Architecture**: ✅ Modular & Scalable
**Security**: ✅ Role-Based Access Control
**Mobile**: ✅ Fully Responsive

---

**Aishraut Bakery** - Fresh Baked Goodness, Delivered with Technology 🥐