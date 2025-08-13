'use client';

import dynamic from 'next/dynamic';

// Importação dinâmica do componente de debug garantindo que seja carregado apenas no cliente
const CartDebug = dynamic(() => import('@/components/CartDebug'), { 
  ssr: false,
  loading: () => null 
});

export default function ClientCartDebug() {
  // Este é um Client Component que pode usar dynamic imports com ssr: false
  return process.env.NODE_ENV !== 'production' ? <CartDebug /> : null;
}
