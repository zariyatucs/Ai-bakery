import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Button } from '../../components/ui/button';
import { authService } from '../../services/auth';
import { authApi } from '../../services/api';
import { toast } from 'sonner';
import { Loader2, Truck, ArrowLeft } from 'lucide-react';

export const DeliveryLoginPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      toast.error('Please enter email and password');
      return;
    }

    try {
      setLoading(true);

      // Sign in with Supabase Auth
      await authService.signIn(formData.email, formData.password);

      // Verify user role
      const userResponse = await authApi.getCurrentUser();
      
      if (userResponse.user.role !== 'delivery') {
        await authService.signOut();
        toast.error('Access denied. Delivery credentials required.');
        return;
      }

      toast.success('Login successful!');
      navigate('/delivery/dashboard');
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex items-center text-gray-600 hover:text-blue-600 mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>

        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
                <Truck className="w-8 h-8 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl">Delivery Login</CardTitle>
            <CardDescription>Sign in to view your deliveries</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="delivery@aishraut.com"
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
                  placeholder="Enter your password"
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>

            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800 font-semibold mb-2">🔑 First Time Setup:</p>
              <p className="text-xs text-blue-700 mb-3">
                Delivery accounts must be created by an admin. Please visit the <Link to="/setup" className="underline font-semibold">Setup Page</Link> to create your account, or ask your admin to create one for you.
              </p>
              <p className="text-sm text-blue-800 font-semibold mb-2">Demo Credentials (if created):</p>
              <p className="text-xs text-blue-700 font-mono">Email: delivery@aishraut.com</p>
              <p className="text-xs text-blue-700 font-mono">Password: delivery123</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};