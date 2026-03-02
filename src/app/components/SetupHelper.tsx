import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { authApi, checkBackendAvailability, isMockMode } from '../services/api';
import { toast } from 'sonner';
import { UserPlus, Loader2, CheckCircle2, AlertCircle, Server, TestTube } from 'lucide-react';

export const SetupHelper = () => {
  const [loading, setLoading] = useState(false);
  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [mockMode, setMockMode] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'admin' as 'admin' | 'delivery',
  });

  // Check server health on mount
  useEffect(() => {
    checkServerHealth();
  }, []);

  const checkServerHealth = async () => {
    try {
      setServerStatus('checking');
      const isOnline = await checkBackendAvailability();
      setServerStatus(isOnline ? 'online' : 'offline');
      setMockMode(isMockMode());
      
      if (isMockMode()) {
        toast.info('Running in Mock Mode', {
          description: 'Backend server is not available. Using local mock data for testing.',
          duration: 4000,
        });
      }
    } catch (error) {
      console.error('Server health check failed:', error);
      setServerStatus('offline');
      setMockMode(true);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.email || !formData.password || !formData.name) {
      toast.error('Please fill in all fields');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    // Check server status before attempting signup
    if (serverStatus === 'offline') {
      toast.error('Server is not responding. Please check server status or try again later.');
      return;
    }

    try {
      setLoading(true);
      await authApi.signup(formData.email, formData.password, formData.name, formData.role);
      toast.success(
        `${formData.role === 'admin' ? 'Admin' : 'Delivery'} account created successfully!`,
        {
          description: `You can now login with ${formData.email}`,
          icon: <CheckCircle2 className="w-5 h-5 text-green-600" />
        }
      );
      
      // Reset form
      setFormData({
        email: '',
        password: '',
        name: '',
        role: 'admin',
      });
    } catch (error: any) {
      console.error('Signup error:', error);
      const errorMessage = error.message || 'Failed to create account';
      
      // Provide more helpful error messages
      if (errorMessage.includes('Failed to fetch') || errorMessage.includes('fetch')) {
        toast.error('Cannot connect to server. Please check that the backend is running.', {
          description: 'Click "Check Server" button to verify server status',
          duration: 5000,
        });
        setServerStatus('offline');
      } else if (errorMessage.includes('already') || errorMessage.includes('exists')) {
        toast.error('This email is already registered. Please use a different email or try logging in.');
      } else if (errorMessage.includes('password')) {
        toast.error('Password error: Please ensure it meets the requirements (minimum 6 characters).');
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserPlus className="w-5 h-5" />
          Create User Account
        </CardTitle>
        <CardDescription>
          Create admin or delivery personnel accounts
        </CardDescription>
        
        {/* Server Status Indicator */}
        <div className="mt-3 pt-3 border-t">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4" />
              <span className="text-sm font-medium">Backend Server:</span>
            </div>
            <div className="flex items-center gap-2">
              {serverStatus === 'checking' && (
                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Checking...
                </span>
              )}
              {serverStatus === 'online' && (
                <span className="text-xs text-green-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Online
                </span>
              )}
              {serverStatus === 'offline' && (
                <span className="text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Offline
                </span>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={checkServerHealth}
                className="h-6 px-2 text-xs"
              >
                Check Server
              </Button>
            </div>
          </div>
          {serverStatus === 'offline' && (
            <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-800">
              ⚠️ Backend server is not responding. Please ensure the Supabase Edge Function is deployed and running.
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="John Doe"
              required
            />
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="user@aishraut.com"
              required
            />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Minimum 6 characters"
              required
            />
          </div>

          <div>
            <Label htmlFor="role">Role</Label>
            <Select
              value={formData.role}
              onValueChange={(value: 'admin' | 'delivery') => 
                setFormData({ ...formData, role: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="delivery">Delivery Personnel</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            type="submit"
            className="w-full bg-amber-600 hover:bg-amber-700"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              'Create Account'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};