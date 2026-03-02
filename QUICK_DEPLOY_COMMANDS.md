# Quick Deploy Commands - Aishraut Bakery

## One-Time Setup

```bash
# Install Supabase CLI (choose one)
brew install supabase/tap/supabase              # macOS
scoop install supabase                           # Windows
npm install -g supabase                          # Any OS

# Login to Supabase
supabase login

# Link your project (replace with your project ref)
supabase link --project-ref YOUR_PROJECT_REF
```

## Deploy Edge Function

```bash
# Deploy the server function
supabase functions deploy server

# View deployment logs
supabase functions logs server --follow
```

## Create Admin Account (First Time)

```bash
# Replace with your actual project ID
curl -X POST https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@aishraut.com",
    "password": "YourSecurePassword123!",
    "name": "Admin User",
    "role": "admin"
  }'
```

## Create Delivery Account

```bash
curl -X POST https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "delivery@aishraut.com",
    "password": "YourSecurePassword123!",
    "name": "Delivery Person",
    "role": "delivery"
  }'
```

## Test Deployment

```bash
# Test health endpoint
curl https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/health

# Expected: {"status":"ok"}
```

## Configure Google OAuth

1. **Google Cloud Console** → https://console.cloud.google.com
   - Create OAuth Client ID
   - Add redirect: `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`

2. **Supabase Dashboard** → Authentication → Providers → Google
   - Enable Google provider
   - Add Client ID and Secret
   - Save

3. **Supabase Dashboard** → Authentication → URL Configuration
   - Site URL: Your production domain
   - Redirect URLs: Add your domain patterns

## Environment Variables (Automatic)

These are automatically available in Supabase Edge Functions:
- ✅ SUPABASE_URL
- ✅ SUPABASE_ANON_KEY
- ✅ SUPABASE_SERVICE_ROLE_KEY

No manual configuration needed!

## Update/Redeploy

```bash
# After making changes to /supabase/functions/server/index.tsx
supabase functions deploy server

# View real-time logs
supabase functions logs server --follow
```

## Useful Commands

```bash
# List all functions
supabase functions list

# Delete a function
supabase functions delete server

# Check Supabase status
supabase status

# Get project details
supabase projects list
```

## Finding Your Project Details

**Project Reference ID:**
- Dashboard → Settings → General → Reference ID

**Project ID (for API URLs):**
- Dashboard → Settings → API → URL shows: `https://PROJECT_ID.supabase.co`

**API Keys:**
- Dashboard → Settings → API
  - `anon` `public` key (for frontend)
  - `service_role` `secret` key (for backend - keep private!)

## Testing Authentication in Browser

1. **Admin Login:** https://yourapp.com/admin/login
   - Email: admin@aishraut.com
   - Password: (what you set)

2. **Delivery Login:** https://yourapp.com/delivery/login
   - Email: delivery@aishraut.com
   - Password: (what you set)

3. **Customer Order:** https://yourapp.com/menu
   - Click "Order" on any product
   - Sign in with Google

## Troubleshooting Quick Fixes

```bash
# Function not updating?
supabase functions deploy server --no-verify-jwt

# See detailed logs
supabase functions logs server --limit 100

# Check if backend is reachable
curl -v https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/health
```

## Production Deployment Checklist

```bash
# 1. Deploy function
supabase functions deploy server

# 2. Create admin account
curl -X POST ...

# 3. Test health check
curl https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-2a0fd1a9/health

# 4. Configure Google OAuth in Supabase Dashboard

# 5. Test login flows in browser
```

## Common Issues

**"Failed to fetch" error:**
- ✅ Check edge function is deployed
- ✅ Verify project ID in URL is correct
- ✅ Check function logs for errors

**Google OAuth not working:**
- ✅ Enable Google in Supabase Dashboard
- ✅ Add correct redirect URLs
- ✅ Verify Client ID and Secret

**Admin can't login:**
- ✅ Verify account was created (check Supabase Auth dashboard)
- ✅ Ensure email_confirm is true
- ✅ Check password meets requirements

---

**Need help?** Check the full DEPLOYMENT_GUIDE.md for detailed instructions.
