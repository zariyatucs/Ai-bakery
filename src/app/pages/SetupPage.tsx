import { Link } from 'react-router';
import { SetupHelper } from '../components/SetupHelper';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { ArrowLeft, CheckCircle, AlertTriangle, ExternalLink } from 'lucide-react';

export const SetupPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Link to="/admin/dashboard" className="inline-flex items-center text-gray-600 hover:text-amber-600 mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Admin Dashboard
        </Link>

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">System Setup</h1>
          <p className="text-gray-600">Initialize your Aishraut Bakery management system</p>
        </div>

        {/* Google OAuth Setup Notice */}
        <div className="mb-8 p-6 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-6 h-6 text-green-600 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold text-green-900 mb-3 text-lg">✨ Google Sign-In for Customers is Ready!</p>
              <p className="text-green-800 mb-4">
                Customers can now sign in with their Google accounts when placing orders. 
                To enable this feature in production, you need to configure Google OAuth in Supabase.
              </p>
              <div className="bg-white/50 p-4 rounded-lg mb-4">
                <p className="font-semibold text-green-900 mb-2">Quick Setup Steps:</p>
                <ol className="list-decimal list-inside space-y-2 text-green-800 text-sm">
                  <li>Go to your Supabase Dashboard → Authentication → Providers</li>
                  <li>Enable "Google" provider and configure OAuth credentials</li>
                  <li>Follow the detailed guide linked below for step-by-step instructions</li>
                  <li>Customers can then sign in with "Continue with Google" button</li>
                </ol>
              </div>
              <a 
                href="https://supabase.com/docs/guides/auth/social-login/auth-google" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-green-700 hover:text-green-900 font-semibold"
              >
                <ExternalLink className="w-4 h-4" />
                View Google OAuth Setup Guide
              </a>
            </div>
          </div>
        </div>

        {/* Backend Status Alert */}
        <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-semibold mb-2">Important: Backend Server Required</p>
              <p className="mb-2">
                This application requires a Supabase Edge Function to be deployed. The server status indicator 
                below will show if the backend is accessible.
              </p>
              <ul className="list-disc list-inside space-y-1 text-blue-700">
                <li>If server shows "Online" (green) - You can proceed with account creation</li>
                <li>If server shows "Offline" (red) - The backend is not responding</li>
                <li>Click "Check Server" to manually verify backend status</li>
              </ul>
              <div className="mt-3">
                <a 
                  href="/DEPLOYMENT_GUIDE.md" 
                  target="_blank"
                  className="inline-flex items-center gap-2 text-blue-700 hover:text-blue-900 font-semibold"
                >
                  <ExternalLink className="w-4 h-4" />
                  View Deployment Guide
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Setup Steps</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-semibold">1. Create Admin Account</p>
                  <p className="text-sm text-gray-600">Use the form to create your first admin account</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-semibold">2. Create Delivery Accounts</p>
                  <p className="text-sm text-gray-600">Create accounts for your delivery personnel</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-semibold">3. Add Products</p>
                  <p className="text-sm text-gray-600">Login as admin and add bakery products</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-semibold">4. Start Receiving Orders</p>
                  <p className="text-sm text-gray-600">Your bakery is ready for business!</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link to="/admin/login" className="block">
                <Button variant="outline" className="w-full justify-start">
                  Admin Login
                </Button>
              </Link>
              <Link to="/delivery/login" className="block">
                <Button variant="outline" className="w-full justify-start">
                  Delivery Login
                </Button>
              </Link>
              <Link to="/menu" className="block">
                <Button variant="outline" className="w-full justify-start">
                  View Menu
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <SetupHelper />

        <div className="mt-12 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold text-blue-900 mb-3">📘 System Features</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-800">
            <div>
              <p className="font-semibold mb-1">Customer Features:</p>
              <ul className="list-disc list-inside space-y-1 text-blue-700">
                <li>Browse products with availability status</li>
                <li>Add items to cart</li>
                <li>Share GPS location for delivery</li>
                <li>Online payment or Cash on Delivery</li>
                <li>Order confirmation and tracking</li>
              </ul>
            </div>
            <div>
              <p className="font-semibold mb-1">Admin Features:</p>
              <ul className="list-disc list-inside space-y-1 text-blue-700">
                <li>Product management (CRUD)</li>
                <li>Availability control</li>
                <li>Order monitoring</li>
                <li>Customer location viewing</li>
                <li>Delivery assignment</li>
                <li>Analytics dashboard</li>
              </ul>
            </div>
            <div>
              <p className="font-semibold mb-1">Delivery Features:</p>
              <ul className="list-disc list-inside space-y-1 text-blue-700">
                <li>View assigned deliveries</li>
                <li>Customer contact information</li>
                <li>GPS navigation to customer</li>
                <li>Mark deliveries as completed</li>
                <li>Delivery history</li>
              </ul>
            </div>
            <div>
              <p className="font-semibold mb-1">Technical Features:</p>
              <ul className="list-disc list-inside space-y-1 text-blue-700">
                <li>Modular architecture</li>
                <li>Role-based access control</li>
                <li>Real-time updates</li>
                <li>Mobile responsive design</li>
                <li>Scalable backend</li>
                <li>Secure authentication</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};