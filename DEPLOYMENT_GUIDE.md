# Aishraut Bakery - Supabase Edge Function Deployment Guide

This guide will help you deploy the authentication and API backend for Aishraut Bakery to Supabase Edge Functions.

## Prerequisites

1. **Supabase Account**: Create a free account at [supabase.com](https://supabase.com)
2. **Supabase CLI**: Install the Supabase CLI on your machine
3. **Project Setup**: Have your Supabase project created and ready

## Step 1: Install Supabase CLI

### On macOS/Linux:
```bash
brew install supabase/tap/supabase
```

### On Windows:
```powershell
scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
scoop install supabase
```

### Alternative (npm):
```bash
npm install -g supabase
```

Verify installation:
```bash
supabase --version
```

## Step 2: Link Your Supabase Project

1. Log in to Supabase CLI:
```bash
supabase login
```

2. Initialize Supabase in your project (if not already done):
```bash
supabase init
```

3. Link to your Supabase project:
```bash
supabase link --project-ref YOUR_PROJECT_REF
```

**To find your PROJECT_REF:**
- Go to your Supabase dashboard
- Click on your project
- Go to Settings → General
- Copy the "Reference ID"

## Step 3: Deploy the Edge Function

Deploy the server function to Supabase:

```bash
supabase functions deploy server
```

The function will be deployed to:
```
https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/
```

## Step 4: Set Up Environment Variables

The edge function requires these environment variables (they are automatically available in Supabase Edge Functions):

- `SUPABASE_URL` - Automatically provided
- `SUPABASE_ANON_KEY` - Automatically provided
- `SUPABASE_SERVICE_ROLE_KEY` - Automatically provided

No additional configuration needed!

## Step 5: Configure Google OAuth (IMPORTANT)

For Google Sign-In to work, you MUST configure Google OAuth in Supabase:

### 5.1 Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
5. Choose "Web application"
6. Add authorized redirect URIs:
   ```
   https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback
   ```
7. Copy the **Client ID** and **Client Secret**

### 5.2 Configure Supabase

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** → **Providers**
3. Find **Google** and enable it
4. Enter your Google **Client ID** and **Client Secret**
5. Save the configuration

### 5.3 Update Site URL

1. Go to **Authentication** → **URL Configuration**
2. Set **Site URL** to your production domain (or `http://localhost:5173` for development)
3. Add redirect URLs:
   ```
   http://localhost:5173/**
   https://yourdomain.com/**
   ```

**📚 Detailed Guide:** https://supabase.com/docs/guides/auth/social-login/auth-google

## Step 6: Test the Deployment

### 6.1 Test Health Check

```bash
curl https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/health
```

Expected response:
```json
{"status":"ok"}
```

### 6.2 Test Product Listing (No Auth Required)

```bash
curl https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/products
```

Expected response:
```json
{"products":[]}
```

### 6.3 Create Admin Account

```bash
curl -X POST https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@aishraut.com",
    "password": "SecurePassword123!",
    "name": "Admin User",
    "role": "admin"
  }'
```

### 6.4 Create Delivery Account

```bash
curl -X POST https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "delivery@aishraut.com",
    "password": "SecurePassword123!",
    "name": "Delivery Person",
    "role": "delivery"
  }'
```

## Step 7: Update Frontend Configuration

Your frontend automatically uses the correct Supabase configuration from `/utils/supabase/info.tsx`. No changes needed!

The app will automatically detect that the backend is available and disable Mock Mode.

## Step 8: Verify Authentication Flow

### 8.1 Test Admin Login
1. Go to `/admin/login`
2. Use credentials: `admin@aishraut.com` / your password
3. You should be redirected to the admin dashboard

### 8.2 Test Delivery Login
1. Go to `/delivery/login`
2. Use credentials: `delivery@aishraut.com` / your password
3. You should be redirected to the delivery dashboard

### 8.3 Test Customer Google Login
1. Go to `/menu`
2. Click "Order" on any product
3. Click "Continue with Google"
4. Sign in with Google account
5. You should be redirected to checkout

## API Endpoints Reference

### Authentication
- `POST /make-server-2a0fd1a9/auth/signup` - Create admin/delivery account
- `GET /make-server-2a0fd1a9/auth/me` - Get current user profile
- `POST /make-server-2a0fd1a9/auth/sync-google-user` - Sync Google OAuth user

### Products
- `GET /make-server-2a0fd1a9/products` - List all products
- `GET /make-server-2a0fd1a9/products/:id` - Get single product
- `POST /make-server-2a0fd1a9/products` - Create product (Admin only)
- `PUT /make-server-2a0fd1a9/products/:id` - Update product (Admin only)
- `DELETE /make-server-2a0fd1a9/products/:id` - Delete product (Admin only)

### Orders
- `GET /make-server-2a0fd1a9/orders` - List orders (Admin/Delivery)
- `GET /make-server-2a0fd1a9/orders/:id` - Get single order
- `POST /make-server-2a0fd1a9/orders` - Create order (Customer)
- `PUT /make-server-2a0fd1a9/orders/:id` - Update order (Admin only)

### Deliveries
- `GET /make-server-2a0fd1a9/delivery-personnel` - List delivery personnel (Admin)
- `POST /make-server-2a0fd1a9/deliveries` - Assign delivery (Admin)
- `PUT /make-server-2a0fd1a9/deliveries/:id` - Update delivery status (Delivery)
- `GET /make-server-2a0fd1a9/my-deliveries` - Get my deliveries (Delivery)

### Analytics
- `GET /make-server-2a0fd1a9/analytics/dashboard` - Get dashboard stats (Admin)

### Payments
- `POST /make-server-2a0fd1a9/payments/update` - Update payment status

## Troubleshooting

### Edge Function Not Deploying
```bash
# Check function logs
supabase functions logs server

# Redeploy with verbose output
supabase functions deploy server --debug
```

### CORS Errors
The function already has CORS configured for all origins (`*`). If you still see CORS errors:
1. Check browser console for exact error
2. Verify the request includes proper headers
3. Check Supabase Edge Function logs

### Authentication Errors
1. Verify your admin/delivery account was created successfully
2. Check that email_confirm is set to true in the signup endpoint
3. Verify the user exists in Supabase Auth dashboard

### Google OAuth Not Working
1. Verify Google OAuth is enabled in Supabase Dashboard
2. Check that Client ID and Secret are correct
3. Verify redirect URLs match exactly
4. Check browser console for error messages
5. Review this guide: https://supabase.com/docs/guides/auth/social-login/auth-google

## Production Checklist

Before going to production:

- [ ] Google OAuth credentials configured
- [ ] Admin account created
- [ ] At least one delivery account created
- [ ] Test products added
- [ ] Site URL configured correctly
- [ ] Redirect URLs configured for production domain
- [ ] Test complete order flow (browse → Google login → checkout → order)
- [ ] Test admin dashboard (login → view products → view orders)
- [ ] Test delivery dashboard (login → view deliveries → update status)
- [ ] Monitor edge function logs for errors

## Database Schema (KV Store)

The system uses Supabase KV Store with these key patterns:

```
user:{userId}           - User profile data
user_email:{email}      - Email to userId mapping
product:{productId}     - Product data
order:{orderId}         - Order data
delivery:{deliveryId}   - Delivery assignment data
```

## Cost Considerations

Supabase Free Tier includes:
- ✅ 500 MB database space
- ✅ 2 GB edge function invocations/month
- ✅ 50 MB edge function size
- ✅ Unlimited API requests (with rate limiting)
- ✅ Social OAuth (Google, GitHub, etc.)

Your bakery app should comfortably fit within the free tier for initial launch and testing.

## Support & Resources

- **Supabase Documentation**: https://supabase.com/docs
- **Edge Functions Guide**: https://supabase.com/docs/guides/functions
- **Authentication Guide**: https://supabase.com/docs/guides/auth
- **Supabase Discord**: https://discord.supabase.com

## Next Steps

1. Deploy the edge function ✅
2. Configure Google OAuth ✅
3. Create admin and delivery accounts ✅
4. Add products via admin dashboard ✅
5. Test customer ordering flow ✅
6. Configure payment gateway (future enhancement)
7. Set up email notifications (future enhancement)
8. Configure custom domain (optional)

---

**Your backend is now ready for production!** 🎉

The system automatically switches from Mock Mode to Live Mode when the backend is available.
