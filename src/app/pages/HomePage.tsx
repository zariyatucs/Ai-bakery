import { Link } from 'react-router';
import { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Clock, MapPin, Phone, ChefHat, TestTube, LogIn, UserPlus } from 'lucide-react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { isMockMode, checkBackendAvailability } from '../services/api';
import { useSession } from '../contexts/SessionContext';

export const HomePage = () => {
  const [showMockBanner, setShowMockBanner] = useState(false);
  const { user } = useSession();

  useEffect(() => {
    checkBackendAvailability().then(() => {
      setShowMockBanner(isMockMode());
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      <Header />
      
      {/* Mock Mode Banner */}
      {showMockBanner && (
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 border-b border-purple-800">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center justify-center gap-3 text-center flex-wrap">
              <TestTube className="w-5 h-5 text-purple-100" />
              <div>
                <p className="text-white font-semibold">🧪 Running in Mock Mode</p>
                <p className="text-purple-100 text-sm">Backend server is not available. Using local test data. Create accounts and test features!</p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
                Fresh Baked
                <span className="text-amber-600"> Goodness</span>
                <br />
                Every Day
              </h1>
              <p className="text-lg text-gray-600">
                Experience the warmth of artisan baking at Aishraut Bakery. 
                From flaky croissants to decadent cakes, we bring you the finest 
                baked goods made with love and tradition.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/menu">
                  <Button size="lg" className="bg-amber-600 hover:bg-amber-700">
                    Order Now
                  </Button>
                </Link>
                {!user && (
                  <>
                    <Link to="/customer-auth?mode=login">
                      <Button size="lg" variant="outline" className="gap-2">
                        <LogIn className="w-5 h-5" />
                        Login
                      </Button>
                    </Link>
                    <Link to="/customer-auth?mode=register">
                      <Button size="lg" variant="outline" className="gap-2">
                        <UserPlus className="w-5 h-5" />
                        Create Account
                      </Button>
                    </Link>
                  </>
                )}
                {user && (
                  <Link to={user.role === 'admin' ? '/admin/dashboard' : user.role === 'delivery' ? '/delivery/dashboard' : '/customer-dashboard'}>
                    <Button size="lg" variant="outline">
                      My Dashboard
                    </Button>
                  </Link>
                )}
              </div>
            </div>
            
            <div className="relative">
              <div className="aspect-square rounded-2xl overflow-hidden shadow-2xl">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1746959482020-e4f61eefba28?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhcnRpc2FuJTIwYmFrZXJ5JTIwYnJlYWQlMjBjcm9pc3NhbnRzfGVufDF8fHx8MTc3MjAyNzk4Nnww&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Fresh bakery products"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-lg shadow-xl">
                <div className="flex items-center space-x-3">
                  <ChefHat className="w-8 h-8 text-amber-600" />
                  <div>
                    <p className="font-bold text-2xl">15+</p>
                    <p className="text-sm text-gray-600">Years of Excellence</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose Us?</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardContent className="pt-6 text-center">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-amber-600" />
                </div>
                <h3 className="text-xl font-bold mb-2">Fresh Daily</h3>
                <p className="text-gray-600">
                  All our products are baked fresh every morning using premium ingredients
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 text-center">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-8 h-8 text-amber-600" />
                </div>
                <h3 className="text-xl font-bold mb-2">Fast Delivery</h3>
                <p className="text-gray-600">
                  Quick and reliable delivery service right to your doorstep
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 text-center">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Phone className="w-8 h-8 text-amber-600" />
                </div>
                <h3 className="text-xl font-bold mb-2">Easy Ordering</h3>
                <p className="text-gray-600">
                  Simple online ordering system with secure payment options
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Featured Products</h2>
            <p className="text-gray-600">Taste the difference quality makes</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <Card className="overflow-hidden hover:shadow-lg transition">
              <div className="aspect-square overflow-hidden">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1737700087841-f2bc25eb0b10?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMGNyb2lzc2FudHMlMjBwYXN0cnl8ZW58MXx8fHwxNzcxOTYxNTM1fDA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Croissants"
                  className="w-full h-full object-cover hover:scale-105 transition"
                />
              </div>
              <CardContent className="p-4">
                <h3 className="text-xl font-bold mb-2">Butter Croissants</h3>
                <p className="text-gray-600 mb-2">Flaky, buttery perfection</p>
                <p className="text-amber-600 font-bold text-lg">₦80</p>
              </CardContent>
            </Card>

            <Card className="overflow-hidden hover:shadow-lg transition">
              <div className="aspect-square overflow-hidden">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1607257882338-70f7dd2ae344?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaG9jb2xhdGUlMjBjYWtlJTIwZGVzc2VydHxlbnwxfHx8fDE3NzE5NTQ5Mzd8MA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Chocolate Cake"
                  className="w-full h-full object-cover hover:scale-105 transition"
                />
              </div>
              <CardContent className="p-4">
                <h3 className="text-xl font-bold mb-2">Chocolate Cake</h3>
                <p className="text-gray-600 mb-2">Rich and decadent</p>
                <p className="text-amber-600 font-bold text-lg">₦500</p>
              </CardContent>
            </Card>

            <Card className="overflow-hidden hover:shadow-lg transition">
              <div className="aspect-square overflow-hidden">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1670307335965-02cd42292094?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkb251dCUyMGNvbG9yZnVsJTIwc3ByaW5rbGVzfGVufDF8fHx8MTc3MjAyNzk4N3ww&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Donuts"
                  className="w-full h-full object-cover hover:scale-105 transition"
                />
              </div>
              <CardContent className="p-4">
                <h3 className="text-xl font-bold mb-2">Glazed Donuts</h3>
                <p className="text-gray-600 mb-2">Sweet and colorful</p>
                <p className="text-amber-600 font-bold text-lg">₦60</p>
              </CardContent>
            </Card>
          </div>

          <div className="text-center">
            <Link to="/menu">
              <Button size="lg" variant="outline">
                View Full Menu
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="mb-2">© 2026 Aishraut Bakery. All rights reserved.</p>
          <div className="flex justify-center space-x-4 text-sm text-gray-400">
            <Link to="/admin/login" className="hover:text-white">Admin</Link>
            <span>•</span>
            <Link to="/delivery/login" className="hover:text-white">Delivery</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
