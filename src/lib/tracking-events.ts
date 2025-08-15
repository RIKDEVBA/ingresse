'use client';

// Tipos para eventos do Facebook Pixel
type MetaEventName = 
  | 'PageView' 
  | 'ViewContent' 
  | 'Search' 
  | 'AddToCart' 
  | 'AddToWishlist' 
  | 'InitiateCheckout' 
  | 'AddPaymentInfo' 
  | 'Purchase' 
  | 'Lead' 
  | 'CompleteRegistration';

// Tipos para eventos do Google Analytics
type GoogleEventName = 
  | 'page_view' 
  | 'view_item' 
  | 'search' 
  | 'add_to_cart' 
  | 'add_to_wishlist' 
  | 'begin_checkout' 
  | 'add_payment_info' 
  | 'purchase' 
  | 'generate_lead' 
  | 'sign_up';

// Verifica se o objeto fbq existe na window
const hasFbPixel = (): boolean => {
  return typeof window !== 'undefined' && typeof (window as any).fbq === 'function';
};

// Verifica se o objeto gtag existe na window
const hasGtag = (): boolean => {
  return typeof window !== 'undefined' && typeof (window as any).gtag === 'function';
};

/**
 * Função para disparar evento do Meta Pixel (Facebook)
 * @param eventName Nome do evento a ser disparado
 * @param data Dados adicionais do evento (opcional)
 */
export const trackMetaEvent = (eventName: MetaEventName, data?: Record<string, any>): void => {
  if (hasFbPixel()) {
    const fbq = (window as any).fbq;
    fbq('track', eventName, data);
    console.log(`[Meta Pixel] Evento "${eventName}" disparado`, data);
  } else {
    console.warn('[Meta Pixel] Evento não disparado: fbq não está disponível');
  }
};

/**
 * Função para disparar evento do Google Analytics/Ads
 * @param eventName Nome do evento a ser disparado
 * @param data Dados adicionais do evento (opcional)
 */
export const trackGtagEvent = (eventName: GoogleEventName | string, data?: Record<string, any>): void => {
  if (hasGtag()) {
    const gtag = (window as any).gtag;
    gtag('event', eventName, data);
    console.log(`[Google Analytics] Evento "${eventName}" disparado`, data);
  } else {
    console.warn('[Google Analytics] Evento não disparado: gtag não está disponível');
  }
};

/**
 * Função para disparar evento de conversão específico do Google Ads
 * @param conversionId ID da conversão do Google Ads
 * @param conversionLabel Label da conversão do Google Ads (opcional)
 * @param data Dados adicionais da conversão (opcional)
 */
export const trackGoogleAdsConversion = (
  conversionId: string,
  conversionLabel?: string,
  data?: Record<string, any>
): void => {
  if (hasGtag()) {
    const gtag = (window as any).gtag;
    const sendTo = conversionLabel 
      ? `${conversionId}/${conversionLabel}` 
      : conversionId;
    
    gtag('event', 'conversion', {
      send_to: sendTo,
      ...data
    });
    console.log(`[Google Ads] Conversão disparada para: ${sendTo}`, data);
  } else {
    console.warn('[Google Ads] Conversão não disparada: gtag não está disponível');
  }
};

/**
 * Função para disparar múltiplos eventos em todas as plataformas disponíveis
 * @param metaEventName Nome do evento do Meta Pixel
 * @param googleEventName Nome do evento do Google Analytics
 * @param data Dados do evento (serão compartilhados entre plataformas)
 */
export const trackAllPlatforms = (
  metaEventName: MetaEventName,
  googleEventName: GoogleEventName | string,
  data?: Record<string, any>
): void => {
  trackMetaEvent(metaEventName, data);
  trackGtagEvent(googleEventName, data);
};
