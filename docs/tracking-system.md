# Documentação do Sistema de Rastreamento de Conversão

Este documento descreve o sistema de rastreamento de eventos e conversões implementado no site do Pirata Festival.

## Visão Geral

O sistema de rastreamento permite a integração com:

1. **Meta Pixel** (Facebook/Instagram)
2. **Google Analytics/Google Ads**
3. **Scripts personalizados** (para outras plataformas)

## Arquitetura do Sistema

### Componentes Principais

1. **Banco de Dados**
   - `SiteSettings`: Armazena IDs de pixels e scripts personalizados

2. **Componentes React**
   - `TrackingPixels.tsx`: Componente servidor que injeta scripts nas páginas
   - `tracking-events.ts`: Funções cliente para disparo de eventos específicos

3. **API**
   - `/api/admin/settings/pixels`: Endpoints para gerenciar configurações

4. **Interface de Administração**
   - `/admin/configuracoes/pixels`: Painel para configurar os pixels

## Eventos Rastreados

| Página | Evento | Descrição |
|--------|--------|-----------|
| Todas | PageView | Carregado automaticamente em todas as páginas |
| /tickets | ViewContent | Lista de ingressos disponíveis |
| /tickets | AddToCart | Quando um ingresso é adicionado ao carrinho |
| /checkout | InitiateCheckout | Quando o usuário inicia o processo de checkout |
| /checkout/success | Purchase | Quando uma compra é finalizada com sucesso |

## Implementação dos Pixels

### Meta Pixel (Facebook/Instagram)

O Meta Pixel é carregado via script no cabeçalho do site:

```javascript
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${metaPixelId}');
fbq('track', 'PageView');
```

### Google Analytics/Ads

O Google Analytics é carregado via script no cabeçalho:

```javascript
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${googleAdsId}');
```

## Como Disparar Eventos

### No Cliente (Componentes Client)

Utilize as funções de helper para disparar eventos:

```javascript
import { trackMetaEvent, trackGtagEvent } from '@/lib/tracking-events';

// Para Meta Pixel
trackMetaEvent('Purchase', {
  value: 100.0,
  currency: 'BRL',
  transaction_id: 'ORDER123'
});

// Para Google Analytics
trackGtagEvent('purchase', {
  value: 100.0,
  currency: 'BRL',
  transaction_id: 'ORDER123',
  items: [...]
});
```

## Customização de Scripts

Os administradores podem adicionar scripts personalizados:

1. **Scripts no Head**: Carregados antes do fechamento da tag `</head>`
2. **Scripts no Body**: Carregados antes do fechamento da tag `</body>`

## Testes e Validação

Para verificar se os pixels estão funcionando:

1. **Meta Pixel**: Use o Facebook Pixel Helper (extensão Chrome)
2. **Google Analytics**: Use o Google Tag Assistant (extensão Chrome)

## Considerações de Privacidade

- Os pixels só são carregados quando o site não está em modo de manutenção
- O administrador deve garantir conformidade com LGPD
- Deve-se informar os usuários sobre o uso de cookies de rastreamento

## Resolução de Problemas

Se os eventos não estiverem sendo rastreados:

1. Verifique se os IDs dos pixels estão configurados corretamente
2. Confirme que o site não está em modo de manutenção
3. Verifique o console do navegador para erros
4. Use as ferramentas de desenvolvedor para confirmar que os scripts foram carregados

## Manutenção

Quando adicionar novas páginas ou funcionalidades que requerem rastreamento:

1. Importe as funções de helper
2. Adicione o código de rastreamento em pontos estratégicos
3. Teste com as ferramentas de validação de pixel

---

**Documento atualizado em:** [DATA ATUAL]
