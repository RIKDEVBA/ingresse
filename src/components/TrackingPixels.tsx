import Script from 'next/script';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Server Component que busca as configurações e renderiza os scripts de rastreamento
export async function TrackingPixels() {
  try {
    const settings = await prisma.siteSettings.findFirst();

    // Se não há configurações ou se está em modo de manutenção, não renderiza nada
    if (!settings || settings.maintenanceMode) return null;

    return (
      <>
        {/* Meta Pixel Base Code */}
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
            {/* Noscript fallback para Meta Pixel */}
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

        {/* Google Ads (gtag.js) Base Code */}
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

        {/* Custom Head Scripts */}
        {settings.customHeadScripts && (
          <div dangerouslySetInnerHTML={{ __html: settings.customHeadScripts }} />
        )}

        {/* Custom Body Scripts - estes devem ir no final do body */}
        {settings.customBodyScripts && (
          <Script id="custom-body-scripts" strategy="lazyOnload">
            {settings.customBodyScripts}
          </Script>
        )}
      </>
    );
  } catch (error) {
    console.error('Erro ao carregar pixels de rastreamento:', error);
    return null;
  } finally {
    await prisma.$disconnect();
  }
}
