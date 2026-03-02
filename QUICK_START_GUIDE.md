# Quick Start Guide - Aishraut Bakery System

## 🚀 Getting Started in 5 Minutes

### Step 1: Test the Home Page (✅ Already Working)
1. Go to the home page (`/`)
2. You'll see **Login** and **Create Account** buttons
3. These buttons change to **My Dashboard** when you're logged in

### Step 2: Create Admin Account (First Time Setup)
```
1. Navigate to /admin/login
2. There's a "Create Admin Account" link (in mock mode)
3. Use these test credentials:
   - Email: admin@aishraut.com
   - Password: admin123
   OR create a new admin account
```

### Step 3: Explore Admin Dashboard
After logging in as admin, you'll have access to:
- **Dashboard** - Overview and statistics
- **Products** - Manage bakery products
- **Orders** - View and manage orders
- **Users** - View all registered users
- **Payments** - Track and verify payments
- **Announcements** - Post customer announcements
- **System Setup** - Configure the system

### Step 4: Test Session Timeout (Optional)
1. Login to any dashboard
2. Don't interact with the page for 10 minutes
3. System will automatically log you out with a notification

### Step 5: Test Customer Registration
1. Go to home page
2. Click **Create Account**
3. Fill in details:
   - Name
   - Email
   - Phone
   - Address
   - Password
4. Or click **Continue with Google**

## 📋 Default Test Accounts (Mock Mode)

### Admin Account
- **Email**: admin@aishraut.com
- **Password**: admin123
- **Access**: Full system access

### Delivery Account
- **Email**: delivery@aishraut.com
- **Password**: delivery123
- **Access**: Delivery dashboard

### Customer Account
- Create one by registering on the home page
- Or use Google OAuth

## 🎯 Feature Testing Checklist

### ✅ Session Management (10-Minute Timeout)
- [ ] Login as any user
- [ ] Wait 10 minutes without interaction
- [ ] Should see "Session expired" notification
- [ ] Should be redirected to login page

### ✅ User Management (Admin Only)
- [ ] Login as admin
- [ ] Go to **Users** page
- [ ] View user statistics
- [ ] Search for users
- [ ] Filter by role (Admin, Delivery, Customer)
- [ ] Click "View" to see user profile

### ✅ Payment Tracking (Admin Only)
- [ ] Login as admin
- [ ] Go to **Payments** page
- [ ] View payment statistics
- [ ] Filter by status (Pending, Paid, Failed)
- [ ] Filter by method (Bank Transfer, Cash)
- [ ] Click "View" on a payment
- [ ] Verify or reject bank transfer payments

### ✅ Announcements (Admin Only)
- [ ] Login as admin
- [ ] Go to **Announcements** page
- [ ] Click "New Announcement"
- [ ] Enter title and message
- [ ] See live preview
- [ ] Click "Create Announcement"
- [ ] Delete an announcement

### ✅ Google OAuth
- [ ] Go to home page
- [ ] Click "Login" or "Create Account"
- [ ] Click "Continue with Google"
- [ ] (Note: Requires Google OAuth setup)

## 🔧 Configuration Needed (Before Production)

### 1. Google Maps API Key
**Location**: `/src/app/components/LocationPicker.tsx` (Line 22)

```typescript
// Replace this:
const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY_HERE';

// With your actual key:
const GOOGLE_MAPS_API_KEY = 'AIzaSy...your-key-here';
```

**How to get**:
1. Go to https://console.cloud.google.com/
2. Create project
3. Enable "Maps JavaScript API" and "Geocoding API"
4. Create API Key
5. Copy and paste above

### 2. Google OAuth Setup
**Follow**: https://supabase.com/docs/guides/auth/social-login/auth-google

Quick steps:
1. Create OAuth credentials in Google Cloud Console
2. Configure in Supabase Dashboard
3. Add redirect URIs
4. Test the login flow

## 📱 Testing on Mobile
- All pages are mobile-responsive
- Test on actual devices or:
  - Chrome DevTools (F12 > Toggle Device Toolbar)
  - Safari Responsive Design Mode
  - Firefox Responsive Design Mode

## 🎨 Customization Quick Guide

### Change Brand Colors
**File**: `/src/styles/theme.css`
```css
:root {
  /* Change amber-600 to your brand color */
  --color-primary: #d97706; /* amber-600 */
}
```

### Change Session Timeout Duration
**File**: `/src/app/contexts/SessionContext.tsx` (Line 13)
```typescript
// Change from 10 minutes to your preferred duration
const SESSION_TIMEOUT = 10 * 60 * 1000; // 10 minutes

// Examples:
// 5 minutes: 5 * 60 * 1000
// 15 minutes: 15 * 60 * 1000
// 30 minutes: 30 * 60 * 1000
```

### Add Bank Transfer Details
**Already configured in**:
- `/src/app/pages/admin/AdminPaymentsPage.tsx`
- Account Number: 3003500607
- Bank Name: Kuda Microfinance Bank
- Account Name: Aishraout Bakery (Fatima Zariyatu Aminu)

To change, search for "3003500607" in the codebase.

## 🐛 Common Issues & Solutions

### Issue: "Session expired" appears too quickly
**Solution**: User activity is being tracked. If you see this immediately, check if you're actually inactive or if there's a console error.

### Issue: Google OAuth not working
**Solution**: 
1. Check if Google OAuth is configured in Supabase
2. Follow the setup guide: https://supabase.com/docs/guides/auth/social-login/auth-google
3. Ensure redirect URIs are correct

### Issue: Image upload not working
**Solution**: 
1. Check if you're logged in as admin
2. Verify Supabase credentials are correct
3. Check browser console for errors
4. Ensure backend is running (or use mock mode)

### Issue: Chat not showing messages
**Solution**:
1. Ensure both users are authenticated
2. Check if backend is running
3. Messages refresh every 5 seconds
4. Check browser console for API errors

### Issue: Can't access admin pages
**Solution**:
1. Make sure you're logged in as admin
2. Check if session has expired
3. Verify role is set to 'admin' in user data

## 📖 Learn More

- **Full Feature Guide**: See `FEATURES_IMPLEMENTATION_GUIDE.md`
- **Implementation Details**: See `IMPLEMENTATION_COMPLETE.md`
- **Troubleshooting**: See `TROUBLESHOOTING.md`
- **Deployment**: See `DEPLOYMENT_GUIDE.md`

## 🎓 Understanding the System

### User Roles
1. **Customer**: Can browse, order, chat with delivery
2. **Delivery**: Can view assigned orders, chat with customers
3. **Admin**: Full system access, manage everything

### Authentication Flow
1. User lands on home page
2. Clicks Login or Create Account
3. Enters credentials or uses Google
4. Gets authenticated
5. Session starts (10-minute timeout)
6. Redirected to appropriate dashboard

### Order Flow
1. Customer browses menu
2. Adds items to cart
3. Proceeds to checkout
4. Selects delivery location (GPS)
5. Chooses payment method
6. Submits order
7. Admin assigns to delivery person
8. Delivery person delivers
9. Customer and delivery can chat

### Payment Flow
1. Customer selects payment method:
   - **Cash**: Payment on delivery
   - **Bank Transfer**: Shows bank details, admin verifies
   - **Card**: Quickteller integration (pending)
   - **Online**: Direct payment (pending)
2. For bank transfers:
   - Customer transfers money
   - System shows "Pending Verification"
   - Admin verifies in Payment dashboard
   - Status updates to "Paid"

## 🚀 Next Development Steps

If you want to continue developing:

1. **Integrate LocationPicker into Checkout**
   ```typescript
   // In CheckoutPage.tsx
   import { LocationPicker } from '../components/LocationPicker';
   
   <LocationPicker
     onLocationSelect={(location) => {
       setAddress(location.address);
       setLatitude(location.latitude);
       setLongitude(location.longitude);
     }}
   />
   ```

2. **Integrate ImageUpload into Products**
   ```typescript
   // In AdminProductsPage.tsx
   import { ImageUpload } from '../components/ImageUpload';
   
   <ImageUpload
     onImageSelect={(file, preview) => {
       setImageFile(file);
     }}
   />
   ```

3. **Add Chat to Customer Dashboard**
   ```typescript
   // In CustomerDashboardPage.tsx
   import { ChatBox } from '../components/ChatBox';
   
   <ChatBox
     orderId={order.id}
     currentUserRole="customer"
   />
   ```

## 🎉 You're Ready!

The system is fully functional in mock mode. Start testing all the features, and when you're ready for production, configure the API keys and deploy to Supabase!

**Happy Baking! 🥐**
