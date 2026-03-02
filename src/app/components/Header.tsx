import { Link } from 'react-router';
import { ShoppingCart, Menu, Home, User } from 'lucide-react';
import { Button } from './ui/button';
import { useCart } from '../contexts/CartContext';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { useEffect, useState } from 'react';

export const Header = () => {
  const { getItemCount } = useCart();
  const itemCount = getItemCount();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Check if user is logged in
    const authToken = localStorage.getItem('authToken');
    setIsLoggedIn(!!authToken);
  }, []);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="text-3xl">🥐</div>
            <div>
              <h1 className="text-2xl font-bold text-amber-600">Aishraut Bakery</h1>
              <p className="text-xs text-gray-600">Fresh Baked Daily</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-700 hover:text-amber-600 transition">
              Home
            </Link>
            <Link to="/menu" className="text-gray-700 hover:text-amber-600 transition">
              Menu
            </Link>
            {isLoggedIn && (
              <Link to="/customer-dashboard" className="text-gray-700 hover:text-amber-600 transition">
                <User className="w-4 h-4 inline mr-1" />
                Dashboard
              </Link>
            )}
            <Link to="/checkout" className="relative">
              <Button variant="outline" size="sm" className="relative">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Cart
                {itemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-amber-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </Button>
            </Link>
          </nav>

          {/* Mobile Navigation */}
          <div className="md:hidden flex items-center space-x-2">
            <Link to="/checkout" className="relative">
              <Button variant="outline" size="sm">
                <ShoppingCart className="w-4 h-4" />
                {itemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-amber-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </Button>
            </Link>
            
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm">
                  <Menu className="w-4 h-4" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <nav className="flex flex-col space-y-4 mt-8">
                  <Link to="/" className="text-lg text-gray-700 hover:text-amber-600 transition">
                    Home
                  </Link>
                  <Link to="/menu" className="text-lg text-gray-700 hover:text-amber-600 transition">
                    Menu
                  </Link>
                  {isLoggedIn && (
                    <Link to="/customer-dashboard" className="text-lg text-gray-700 hover:text-amber-600 transition">
                      Dashboard
                    </Link>
                  )}
                  <Link to="/checkout" className="text-lg text-gray-700 hover:text-amber-600 transition">
                    Cart ({itemCount})
                  </Link>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};