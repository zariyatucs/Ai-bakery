# Complete Customer Order Flow Documentation

## Overview
The Aishraut Bakery system now implements a complete, persistent order flow that handles authentication seamlessly. Cart data persists across all navigation and authentication redirects.

## Complete Order Flow

### 1. MENU PAGE (`/menu`)

**Features:**
- Display all bakery products with:
  - Product image
  - Product name
  - Price in Nigerian Naira (₦)
  - Availability status badge
  - Two action buttons:
    - **"Order Now"** - Adds to cart and proceeds to checkout
    - **"Add to Cart"** - Adds to cart and stays on menu

**User Actions:**
1. User clicks "Order Now" or "Add to Cart" on any available product
2. Quantity selection dialog appears

### 2. QUANTITY SELECTION DIALOG

**Features:**
- Shows selected product with image and price
- Quantity selector with +/- buttons
- Real-time total calculation
- Action button:
  - "Next - Continue to Order" (for Order Now)
  - "Add to Cart" (for Add to Cart)

**Persistence:**
- Cart items stored in CartContext (React state)
- Pending order saved to localStorage for recovery after auth
- Cart persists across navigation and page refreshes

### 3. AUTHENTICATION CHECK

**Scenario A: User is NOT logged in (Order Now clicked)**
- System checks for `authToken` in localStorage
- If not found, redirects to `/customer-auth`
- Cart data is preserved in localStorage under key `pendingOrder`

**Scenario B: User is logged in**
- System proceeds directly to order confirmation page
- No authentication required

**Scenario C: User clicks "Add to Cart"**
- Item added to cart immediately
- User stays on menu page
- Can continue shopping

### 4. CUSTOMER AUTHENTICATION PAGE (`/customer-auth`)

**Two Modes:**

#### A. Login Mode
**Fields:**
- Email (with icon)
- Password (with icon)
- "Login" button

**Features:**
- After successful login:
  - Saves `authToken` to localStorage
  - Cart is automatically restored
  - Redirects to `/order-confirmation`

#### B. Registration Mode
**Fields:**
- Full Name (with icon)
- Email (with icon)
- Phone Number (with icon, placeholder: +234 xxx xxx xxxx)
- Address (with icon)
- Password (with icon)
- "Create Account" button

**Features:**
- Creates customer account with role='customer'
- In Mock Mode: Stores in mockUsers Map
- In Live Mode: Creates via Supabase Auth + syncs to backend
- After successful registration:
  - Shows success message
  - Switches to Login mode
  - Pre-fills email

**Toggle:**
- "Don't have an account? Create Account" (when in Login mode)
- "Already have an account? Login" (when in Registration mode)

#### C. Google Sign-In (Both Modes)

**Button:**
- Official Google branding with multi-color logo
- "Continue with Google" text

**Flow:**
1. User clicks "Continue with Google"
2. Redirects to Google OAuth consent screen
3. After authentication:
   - In Mock Mode:
     - Generates mock customer ID and email
     - Saves to localStorage
     - Returns to menu
   - In Live Mode:
     - Supabase handles OAuth callback
     - Backend automatically creates customer profile via `/auth/sync-google-user`
     - Sets role as 'customer'
4. Cart is restored from localStorage
5. Redirects to `/order-confirmation`

### 5. ORDER CONFIRMATION PAGE (`/order-confirmation`)

**Purpose:** Review order before final submission

**Layout:** 2-column grid (responsive)

#### Left Column (2/3 width):

**A. Your Items Card**
- Lists all cart items with:
  - Product image (thumbnail)
  - Product name
  - Quantity
  - Price per item
  - Subtotal (price × quantity)
  - Delete button (trash icon)
- Total amount at bottom

**B. Delivery Information Card**
**Required Fields:**
- Full Name (pre-filled from profile)
- Phone Number (pre-filled from profile)
- Delivery Address (pre-filled from profile)
- All fields have icons and validation

**Optional Feature:**
- "Share GPS Location" button
  - Uses browser geolocation API
  - Captures latitude and longitude
  - Shows coordinates when captured
  - Green checkmark when location shared

#### Right Column (1/3 width - Sticky):

**Payment Summary Card**
- Payment method selector:
  - Cash on Delivery (default)
  - Online Payment
- Order summary:
  - Subtotal
  - Delivery: FREE
  - Total Amount (bold, highlighted)
- "Confirm Order" button (large, primary)
- Terms agreement text

**Validation:**
- All required fields must be filled
- Cart must not be empty
- Shows error toast if validation fails

### 6. ORDER SUBMISSION

When user clicks "Confirm Order":

**Process:**
1. Validates all fields
2. Prepares order data:
   ```javascript
   {
     customerName,
     phoneNumber,
     address,
     latitude: (if GPS shared),
     longitude: (if GPS shared),
     items: [{ name, quantity, price }],
     totalAmount: calculated total,
     paymentMethod: 'online' or 'Cash on Delivery'
   }
   ```
3. Sends POST request to `/orders` endpoint
4. On success:
   - Clears cart (CartContext)
   - Removes `pendingOrder` from localStorage
   - Shows success toast
   - Redirects to `/order-success/:orderId`

### 7. ORDER SUCCESS PAGE (`/order-success/:orderId`)

**Success Banner:**
- Large green checkmark icon
- "Order Confirmed!" heading
- Thank you message

**Order Details Card:**
- Order ID (truncated)
- Order Status
- Payment Method
- Payment Status

**Delivery Information Card:**
- Customer Name (with icon)
- Phone Number (with icon)
- Delivery Address (with icon)
- GPS status indicator (if location shared)

**Items Ordered Card:**
- List of all ordered items
- Quantity for each item
- Price per item × quantity
- Total amount (highlighted)

**Action Buttons:**
- "View Dashboard" - Goes to `/customer-dashboard`
- "Continue Shopping" - Returns to `/menu`

**Info Message:**
- Amber alert box with success message
- Mentions delivery team will contact customer

### 8. CUSTOMER DASHBOARD PAGE (`/customer-dashboard`)

**Header:**
- "Back to Menu" link
- "Logout" button

**Profile Summary Cards (3 cards in grid):**

**A. Profile Card**
- Customer name
- Email
- Phone number
- Address

**B. Total Orders Card**
- Count of all orders placed

**C. Total Spent Card**
- Sum of all order amounts in ₦

**Order History Card:**
- Lists all customer orders
- For each order:
  - Order ID
  - Order date (formatted)
  - Order status badge (color-coded)
  - Payment status badge (color-coded)
  - Items list with quantities
  - Total amount
  - Delivery address

**Empty State:**
- Shows when no orders exist
- "Start Shopping" button to go to menu

**Order Filtering:**
- Shows only orders belonging to logged-in customer
- Filtered by customer name or phone number

## Important Logic Features

### Cart Persistence
```javascript
// Cart persists in three layers:
1. React Context (CartContext) - Active session
2. localStorage ('pendingOrder') - Across auth redirects
3. Backend database - After order confirmation
```

### Authentication State
```javascript
// Checked via localStorage:
const authToken = localStorage.getItem('authToken');
const userEmail = localStorage.getItem('userEmail');
const isGoogleAuth = localStorage.getItem('isGoogleAuth');
```

### Order Data Flow
```
Menu → Quantity Dialog → Cart
  ↓
Check Auth
  ↓
If not logged in → Auth Page → Order Confirmation
  ↓
If logged in → Order Confirmation directly
  ↓
Submit Order → Order Success → Dashboard
```

### Data Recovery After Auth
```javascript
// After successful login/registration:
1. Restore cart from localStorage ('pendingOrder')
2. Redirect to order confirmation
3. User continues exactly where they stopped
```

## Mock Mode vs Live Mode

### Mock Mode (No Backend)
- All data stored in memory (Map objects)
- Cart persists in localStorage
- Demo accounts work with any password
- Google OAuth simulated locally
- Perfect for testing and development

### Live Mode (With Backend)
- Supabase Auth for authentication
- Edge Function for API
- KV Store for data persistence
- Real Google OAuth integration
- Production-ready

## User Roles

### Customer
- **Sign-in Methods:**
  - Google OAuth (recommended)
  - Email/Password (with registration)
- **Access:**
  - Browse menu
  - Place orders
  - View dashboard
  - Track order history

### Admin
- **Sign-in:** Email/Password only
- **Access:**
  - All customer features
  - Product management
  - Order management
  - Delivery assignment
  - Analytics dashboard
  - System setup

### Delivery
- **Sign-in:** Email/Password only
- **Access:**
  - View assigned deliveries
  - Update delivery status
  - Access customer info
  - Navigate to customer location

## API Endpoints Used

### Customer Flow
- `POST /orders` - Create new order (no auth required)
- `GET /products` - List all products (public)
- `GET /auth/me` - Get current user profile (requires auth)
- `POST /auth/sync-google-user` - Sync Google OAuth user (auto)

### Authentication
- `POST /auth/signup` - Create account (for admin/delivery)
- Supabase `auth.signUp()` - Create customer account (Google/Email)
- Supabase `auth.signInWithPassword()` - Email/Password login
- Supabase `auth.signInWithOAuth()` - Google sign-in

## Testing the Flow

### Complete Test Scenario

1. **Visit Menu** (`/menu`)
   - Browse products
   - Click "Order Now" on an available product

2. **Select Quantity**
   - Choose quantity (e.g., 3)
   - Click "Next - Continue to Order"

3. **Authentication** (if not logged in)
   - Try Google Sign-In
   - Or create account with email/password
   - Or login with existing account

4. **Review Order** (`/order-confirmation`)
   - Verify items in cart
   - Fill delivery information
   - Optionally share GPS location
   - Select payment method
   - Click "Confirm Order"

5. **Success** (`/order-success/:orderId`)
   - See order confirmation
   - View order details
   - Go to dashboard or continue shopping

6. **Dashboard** (`/customer-dashboard`)
   - View profile
   - See order history
   - Track order status

## Mobile Responsive

All pages are fully responsive:
- Menu: Grid adapts to screen size
- Auth Page: Single column on mobile
- Order Confirmation: Stacked layout on mobile
- Dashboard: Cards stack vertically on mobile

## Currency

All prices displayed in Nigerian Naira (₦):
- Menu products
- Cart items
- Order totals
- Dashboard summaries

## Key Files

### Pages
- `/src/app/pages/MenuPage.tsx` - Product listing with order buttons
- `/src/app/pages/CustomerAuthPage.tsx` - Login/Register/Google OAuth
- `/src/app/pages/OrderConfirmationPage.tsx` - Order review and submission
- `/src/app/pages/OrderSuccessPage.tsx` - Post-order success
- `/src/app/pages/CustomerDashboardPage.tsx` - Customer profile and orders

### Services
- `/src/app/services/auth.ts` - Authentication logic
- `/src/app/services/api.ts` - API communication
- `/src/app/contexts/CartContext.tsx` - Cart state management

### Backend
- `/supabase/functions/server/index.tsx` - Edge Function with all endpoints

## Security Features

1. **Authentication Required:**
   - Order confirmation requires logged-in user
   - Dashboard requires authentication
   - Token validated on each request

2. **Data Protection:**
   - Passwords hashed by Supabase
   - Service role key never exposed to frontend
   - CORS properly configured

3. **Input Validation:**
   - Email format validation
   - Phone number format validation
   - Required field validation
   - Cart not empty validation

## Success Indicators

✅ Cart persists across all navigation
✅ Authentication doesn't lose order data
✅ Google OAuth works seamlessly
✅ Email/Password registration and login work
✅ Order submission successful
✅ Dashboard shows order history
✅ Mobile responsive throughout
✅ Proper error handling with toast notifications
✅ Loading states for async operations
✅ GPS location sharing optional feature

---

**The complete order flow is now production-ready!** 🎉
