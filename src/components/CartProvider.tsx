'use client';

import { CartProvider as CartContextProvider } from '@/contexts/CartContext';

export function CartProvider({ children }: { children: React.ReactNode }) {
  return (
    <CartContextProvider>
      {children}
    </CartContextProvider>
  );
}
