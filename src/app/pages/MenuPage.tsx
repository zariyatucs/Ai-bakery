import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { Header } from '../components/Header';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { Input } from '../components/ui/input';
import { productsApi } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { authService } from '../services/auth';
import { toast } from 'sonner';
import { Loader2, ShoppingCart, Plus, Minus } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  availabilityStatus: string;
}

export const MenuPage = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showQuantityDialog, setShowQuantityDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [orderAction, setOrderAction] = useState<'order' | 'cart'>('order');
  const { addToCart } = useCart();

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await productsApi.getAll();
      setProducts(response.products || []);
    } catch (error) {
      console.error('Failed to load products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleOrderNow = (product: Product) => {
    if (product.availabilityStatus !== 'Available') {
      toast.error('This product is not available');
      return;
    }

    setSelectedProduct(product);
    setQuantity(1);
    setOrderAction('order');
    setShowQuantityDialog(true);
  };

  const handleAddToCartClick = (product: Product) => {
    if (product.availabilityStatus !== 'Available') {
      toast.error('This product is not available');
      return;
    }

    setSelectedProduct(product);
    setQuantity(1);
    setOrderAction('cart');
    setShowQuantityDialog(true);
  };

  const handleNext = async () => {
    if (!selectedProduct) return;

    // Save to localStorage for persistence across auth redirects
    const cartItem = {
      productId: selectedProduct.id,
      name: selectedProduct.name,
      price: selectedProduct.price,
      image: selectedProduct.image,
      quantity,
    };

    // Add to cart
    for (let i = 0; i < quantity; i++) {
      addToCart({
        productId: selectedProduct.id,
        name: selectedProduct.name,
        price: selectedProduct.price,
        image: selectedProduct.image,
      });
    }

    // Store in localStorage for recovery after auth
    const pendingOrder = {
      product: cartItem,
      timestamp: Date.now(),
    };
    localStorage.setItem('pendingOrder', JSON.stringify(pendingOrder));

    setShowQuantityDialog(false);

    if (orderAction === 'order') {
      // Check if user is logged in
      const authToken = localStorage.getItem('authToken');
      
      if (!authToken) {
        // Redirect to auth page
        toast.info('Please sign in to continue');
        navigate('/customer-auth');
      } else {
        // User is logged in, go to order confirmation
        toast.success(`${selectedProduct.name} x${quantity} added to cart`);
        navigate('/order-confirmation');
      }
    } else {
      // Just add to cart and stay on menu
      toast.success(`${selectedProduct.name} x${quantity} added to cart`);
    }
  };

  const incrementQuantity = () => setQuantity(prev => prev + 1);
  const decrementQuantity = () => setQuantity(prev => prev > 1 ? prev - 1 : 1);

  const getAvailabilityBadge = (status: string) => {
    switch (status) {
      case 'Available':
        return <Badge className="bg-green-500">Available</Badge>;
      case 'Not Available':
        return <Badge className="bg-red-500">Not Available</Badge>;
      case 'Out of Stock':
        return <Badge className="bg-orange-500">Out of Stock</Badge>;
      case 'Coming Soon':
        return <Badge className="bg-blue-500">Coming Soon</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Our Menu</h1>
          <p className="text-gray-600">Explore our delicious selection of freshly baked goods</p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-600 text-lg">No products available at the moment</p>
            <p className="text-gray-500 text-sm mt-2">Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <Card key={product.id} className="overflow-hidden hover:shadow-lg transition">
                <div className="relative">
                  <div className="aspect-square overflow-hidden">
                    <ImageWithFallback
                      src={product.image || 'https://images.unsplash.com/photo-1746959482020-e4f61eefba28?w=400'}
                      alt={product.name}
                      className="w-full h-full object-cover hover:scale-105 transition"
                    />
                  </div>
                  <div className="absolute top-3 right-3">
                    {getAvailabilityBadge(product.availabilityStatus)}
                  </div>
                </div>

                <CardContent className="p-4">
                  <h3 className="text-xl font-bold mb-2">{product.name}</h3>
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                    {product.description || 'Delicious baked goods made fresh daily'}
                  </p>
                  <div className="mb-3">
                    <p className="text-amber-600 font-bold text-2xl">₦{product.price.toLocaleString()}</p>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <Button
                      className="w-full bg-amber-600 hover:bg-amber-700"
                      onClick={() => handleOrderNow(product)}
                      disabled={product.availabilityStatus !== 'Available'}
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Order Now
                    </Button>
                    
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => handleAddToCartClick(product)}
                      disabled={product.availabilityStatus !== 'Available'}
                    >
                      Add to Cart
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Quantity Selection Dialog */}
      <Dialog open={showQuantityDialog} onOpenChange={setShowQuantityDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Select Quantity</DialogTitle>
          </DialogHeader>
          
          {selectedProduct && (
            <div className="space-y-6">
              <div className="bg-amber-50 p-4 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded overflow-hidden flex-shrink-0">
                    <ImageWithFallback
                      src={selectedProduct.image || 'https://images.unsplash.com/photo-1746959482020-e4f61eefba28?w=100'}
                      alt={selectedProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-lg">{selectedProduct.name}</p>
                    <p className="text-amber-600 font-bold text-xl">₦{selectedProduct.price.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Quantity</label>
                <div className="flex items-center gap-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={decrementQuantity}
                    className="h-10 w-10 p-0"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  
                  <Input
                    type="number"
                    value={quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      if (val > 0) setQuantity(val);
                    }}
                    className="text-center font-bold text-lg h-10 w-20"
                    min="1"
                  />
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={incrementQuantity}
                    className="h-10 w-10 p-0"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Total:</span>
                  <span className="text-2xl font-bold text-amber-600">
                    ₦{(selectedProduct.price * quantity).toLocaleString()}
                  </span>
                </div>
              </div>

              <Button
                onClick={handleNext}
                className="w-full bg-amber-600 hover:bg-amber-700"
                size="lg"
              >
                {orderAction === 'order' ? 'Next - Continue to Order' : 'Add to Cart'}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};