# Troubleshooting Guide - Aishraut Bakery

## Common Issues and Solutions

### 1. Edge Function Deployment Issues

#### Error: "Failed to deploy function"
```bash
# Solution: Check if you're logged in
supabase login

# Solution: Verify project link
supabase link --project-ref YOUR_PROJECT_REF

# Solution: Deploy with debug flag
supabase functions deploy server --debug
```

#### Error: "Function not found"
```bash
# Check if function is deployed
supabase functions list

# Redeploy the function
supabase functions deploy server
```

#### Error: "Permission denied"
```bash
# Make sure you have the correct permissions
# Check if you're linked to the correct project
supabase projects list
```

---

### 2. Authentication Issues

#### Admin/Delivery Login Fails

**Symptoms**: "Invalid login credentials" error

**Solutions**:
1. Verify account was created successfully:
   ```bash
   # Create account
   curl -X POST https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/auth/signup \
     -H "Content-Type: application/json" \
     -d '{
       "email": "admin@aishraut.com",
       "password": "YourPassword123!",
       "name": "Admin",
       "role": "admin"
     }'
   ```

2. Check Supabase Auth dashboard:
   - Go to Authentication → Users
   - Verify user exists with correct email

3. Verify user role in KV store:
   - The user must have `role: "admin"` or `role: "delivery"` in KV store

4. Clear browser cache and try again

#### Google OAuth Not Working

**Symptoms**: 
- "Provider is not enabled" error
- Redirect loop
- "Invalid redirect URL" error

**Solutions**:

1. **Enable Google Provider**:
   - Supabase Dashboard → Authentication → Providers
   - Enable "Google"
   - Add Client ID and Secret

2. **Configure Redirect URLs**:
   - Supabase Dashboard → Authentication → URL Configuration
   - Site URL: `https://yourdomain.com` or `http://localhost:5173`
   - Redirect URLs:
     ```
     http://localhost:5173/**
     https://yourdomain.com/**
     ```

3. **Google Cloud Console**:
   - Authorized redirect URIs must include:
     ```
     https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback
     ```

4. **Clear Browser Cookies**:
   - Google OAuth uses cookies
   - Clear site data and try again

---

### 3. Backend Connection Issues

#### "Failed to fetch" Error

**Symptoms**: API calls fail with network error

**Solutions**:

1. **Verify Edge Function is Deployed**:
   ```bash
   curl https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/health
   
   # Expected: {"status":"ok"}
   ```

2. **Check Project ID is Correct**:
   - Open `/utils/supabase/info.tsx`
   - Verify `projectId` matches your Supabase project

3. **Check CORS Settings**:
   - Edge function already has CORS enabled for all origins
   - If still failing, check browser console for exact error

4. **View Edge Function Logs**:
   ```bash
   supabase functions logs server --follow
   ```

5. **Test with curl**:
   ```bash
   # Test products endpoint
   curl https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/products
   ```

#### Mock Mode Won't Disable

**Symptoms**: App stays in mock mode even after backend is deployed

**Solutions**:

1. **Clear Local Storage**:
   - Open browser DevTools → Application → Local Storage
   - Clear all data
   - Refresh page

2. **Verify Backend is Accessible**:
   ```bash
   curl https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/health
   ```

3. **Check API Endpoint**:
   - Open browser console
   - Look for backend availability check logs
   - Verify no CORS or network errors

---

### 4. Product Management Issues

#### Can't Create Products

**Symptoms**: "Forbidden" or "Unauthorized" error when creating products

**Solutions**:

1. **Verify Admin Role**:
   - Login with admin account
   - Check user profile has `role: "admin"`

2. **Check Authentication Token**:
   - Open DevTools → Application → Local Storage
   - Verify `authToken` exists and is valid

3. **Check Edge Function Logs**:
   ```bash
   supabase functions logs server --follow
   ```

4. **Test with curl**:
   ```bash
   # Get your access token first (login as admin)
   # Then test product creation
   curl -X POST https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/products \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
     -d '{
       "name": "Test Product",
       "price": 100,
       "description": "Test",
       "availabilityStatus": "Available"
     }'
   ```

#### Products Don't Show on Menu

**Solutions**:

1. **Check Product Availability**:
   - Products must have `availabilityStatus: "Available"`

2. **Verify Products Exist**:
   ```bash
   curl https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/products
   ```

3. **Check Browser Console**:
   - Look for API errors
   - Verify products are being fetched

---

### 5. Order Placement Issues

#### Can't Place Orders

**Symptoms**: Order fails to submit

**Solutions**:

1. **Check Required Fields**:
   - Customer name is required
   - Phone number is required
   - Address is required
   - At least one item in cart

2. **Verify Backend is Accessible**:
   - Orders can be placed without authentication
   - But backend must be running

3. **Check Cart State**:
   - Open React DevTools
   - Check CartContext has items

4. **View Network Tab**:
   - Open DevTools → Network
   - Find the POST request to `/orders`
   - Check response for error details

#### Google Sign-In Required for Ordering

**Expected Behavior**: 
- When clicking "Order" on menu items, users must sign in with Google
- This is the intended flow for customer authentication

**To Allow Orders Without Google**:
- Orders can still be placed without logging in at checkout
- Google sign-in is only required when using "Order Now" button on menu

---

### 6. Delivery Management Issues

#### Delivery Personnel Can't See Orders

**Solutions**:

1. **Verify Delivery Account**:
   - Must have `role: "delivery"`
   - Check in Supabase Auth dashboard

2. **Check Delivery Assignment**:
   - Orders must be assigned to delivery personnel by admin
   - Use admin dashboard to assign deliveries

3. **Verify Authentication**:
   - Delivery personnel must be logged in
   - Check access token in localStorage

#### Can't Update Delivery Status

**Solutions**:

1. **Verify Delivery is Assigned to User**:
   - User can only update their own deliveries
   - Check in edge function logs

2. **Check API Request**:
   ```bash
   curl -X PUT https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/deliveries/DELIVERY_ID \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
     -d '{"deliveryStatus": "In Transit"}'
   ```

---

### 7. Environment Variable Issues

#### "SUPABASE_URL is undefined"

**Solutions**:

1. **In Edge Functions**: Environment variables are automatically provided
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

2. **In Frontend**: Update `/utils/supabase/info.tsx`:
   ```typescript
   export const projectId = 'YOUR_PROJECT_ID';
   export const publicAnonKey = 'YOUR_ANON_KEY';
   ```

3. **Find Your Values**:
   - Dashboard → Settings → API
   - Copy Project URL and anon key

---

### 8. Database/KV Store Issues

#### Data Not Persisting

**Solutions**:

1. **Check KV Store Status**:
   - Supabase KV Store is part of the platform
   - No manual setup required

2. **Verify Edge Function Has Access**:
   - `/supabase/functions/server/kv_store.tsx` is protected
   - Don't modify this file

3. **Check Edge Function Logs**:
   ```bash
   supabase functions logs server
   ```

4. **Test KV Store**:
   - Create a product in admin dashboard
   - Verify it appears on menu
   - Check edge function logs for KV operations

---

### 9. Performance Issues

#### Slow API Responses

**Solutions**:

1. **Check Edge Function Region**:
   - Edge functions run on the edge (close to users)
   - Response should be fast (<500ms)

2. **Optimize KV Queries**:
   - Use `getByPrefix` for batch operations
   - Avoid multiple individual `get` calls

3. **Check Network Tab**:
   - Identify slow requests
   - Look for unnecessary API calls

---

### 10. Development Issues

#### Changes Not Reflecting

**Solutions**:

1. **Clear Browser Cache**:
   - Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)

2. **Rebuild Frontend**:
   ```bash
   npm run build
   ```

3. **Redeploy Edge Function**:
   ```bash
   supabase functions deploy server
   ```

4. **Check Browser Console**:
   - Look for cached assets
   - Disable cache in DevTools → Network tab

---

## Debugging Commands

### Check Edge Function Status
```bash
# View logs
supabase functions logs server --follow

# Test health endpoint
curl https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/health

# List all functions
supabase functions list
```

### Check Authentication
```bash
# Create test admin
curl -X POST https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@test.com",
    "password": "Test123!",
    "name": "Test User",
    "role": "admin"
  }'
```

### Check Products
```bash
# List all products
curl https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/products

# Get single product
curl https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/products/PRODUCT_ID
```

### Check Orders
```bash
# List all orders (requires auth)
curl https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/orders \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Getting Help

### Check Documentation
1. `/DEPLOYMENT_GUIDE.md` - Complete deployment guide
2. `/QUICK_DEPLOY_COMMANDS.md` - Quick reference
3. `/IMPLEMENTATION_SUMMARY.md` - Feature overview

### Supabase Resources
- **Documentation**: https://supabase.com/docs
- **Discord**: https://discord.supabase.com
- **GitHub**: https://github.com/supabase/supabase

### Common Error Codes

| Code | Meaning | Solution |
|------|---------|----------|
| 401 | Unauthorized | Check authentication token |
| 403 | Forbidden | Check user role/permissions |
| 404 | Not Found | Verify resource exists |
| 500 | Server Error | Check edge function logs |

---

## Still Having Issues?

1. **Check Edge Function Logs First**:
   ```bash
   supabase functions logs server --limit 100
   ```

2. **Enable Verbose Logging**:
   - Open browser DevTools → Console
   - Look for detailed error messages

3. **Test Each Component**:
   - Backend (edge function health check)
   - Authentication (login flow)
   - Products (create/list)
   - Orders (create/list)

4. **Start Fresh**:
   - Clear all browser data
   - Redeploy edge function
   - Create new admin account
   - Test each feature step by step

---

**Remember**: The app supports Mock Mode for full testing without a backend. If the backend is causing issues, you can still test all features in Mock Mode!
