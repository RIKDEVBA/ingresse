'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Cookies from 'js-cookie';

export const PROMOTER_COOKIE_KEY = 'pistapirata_ref';

export default function PromoterTracker() {
  const searchParams = useSearchParams();
  const refCode = searchParams.get('ref');

  useEffect(() => {
    if (refCode) {
      // Salva o código no cookie por 30 dias.
      // A última visita sobrescreve a anterior (Last Click Attribution).
      Cookies.set(PROMOTER_COOKIE_KEY, refCode, { expires: 30 });
      
      // Log para debug (remover em produção)
      console.log(`Código de divulgador rastreado: ${refCode}`);
    }
  }, [refCode]);

  return null; // Este componente não renderiza nada.
}
