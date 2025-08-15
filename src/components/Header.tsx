// src/components/Header.tsx
import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';

export function Header() {
  const { cartItems, total } = useCart();
  
  return (
    <header className="bg-black/90 text-white py-4 sticky top-0 z-10">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center">
          <Link href="/" className="text-lg font-semibold cursor-pointer hover:text-yellow-400 transition-colors">
            PIRATA FESTIVAL
          </Link>
          
          {cartItems.length > 0 && (
            <div>
              <Link 
                href="/checkout" 
                className="bg-yellow-600 text-black px-4 py-2 rounded text-sm font-medium hover:bg-yellow-500 transition-colors"
              >
                {cartItems.reduce((sum, item) => sum + item.quantity, 0)} item(s) • R$ {total.toFixed(2)}
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
