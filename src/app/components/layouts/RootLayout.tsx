import { Outlet } from 'react-router';
import { CartProvider } from '../../contexts/CartContext';
import { SessionProvider } from '../../contexts/SessionContext';

export const RootLayout = () => {
  return (
    <SessionProvider>
      <CartProvider>
        <div className="min-h-screen bg-gray-50">
          <Outlet />
        </div>
      </CartProvider>
    </SessionProvider>
  );
};