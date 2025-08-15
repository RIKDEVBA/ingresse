import { ReactNode } from 'react';
import Script from 'next/script';
import prisma from '@/lib/prisma';

export async function TrackingPixels() {
  // Buscar as configurações do site
  const settings = await prisma.siteSettings.findFirst();

  // Se não há configurações ou o site está em manutenção, não renderize nada
  if (!settings || settings.maintenanceMode) {
    return null;
  }

  return (
    <>
      {/* Meta Pixel */}
      {settings.metaPixelId && (
        <>
          <Script id="meta-pixel-base" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${settings.metaPixelId}');
              fbq('track', 'PageView');
            `}
          </Script>
          <noscript>
            <img
              height="1"
              width="1"
              style={{ display: 'none' }}
              src={`https://www.facebook.com/tr?id=${settings.metaPixelId}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        </>
      )}

      {/* Google Ads */}
      {settings.googleAdsId && (
        <>
          <Script
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${settings.googleAdsId}`}
          />
          <Script id="google-ads-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${settings.googleAdsId}');
            `}
          </Script>
        </>
      )}

      {/* Custom Scripts para o head */}
      {settings.customHeadScripts && (
        <Script
          id="custom-head-scripts"
          dangerouslySetInnerHTML={{ __html: settings.customHeadScripts }}
          strategy="afterInteractive"
        />
      )}

      {/* Não incluímos aqui os scripts do body, pois eles serão adicionados no layout principal */}
    </>
  );
}

// Componente para scripts que devem ir no final do body
export async function BodyScripts() {
  // Buscar as configurações do site
  const settings = await prisma.siteSettings.findFirst();

  // Se não há configurações ou o site está em manutenção, não renderize nada
  if (!settings || settings.maintenanceMode || !settings.customBodyScripts) {
    return null;
  }

  return (
    <Script
      id="custom-body-scripts"
      dangerouslySetInnerHTML={{ __html: settings.customBodyScripts }}
      strategy="afterInteractive"
    />
  );
}
