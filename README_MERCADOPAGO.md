// .env.local
DATABASE_URL=postgresql://user:password@localhost:5432/piratafestival
NEXTAUTH_SECRET=sua_chave_secreta_aqui
NEXTAUTH_URL=http://localhost:3000
MERCADO_PAGO_ACCESS_TOKEN=TEST-0123456789abcdef0123456789abcdef-000000-000000
MERCADO_PAGO_PUBLIC_KEY=TEST-00000000-0000-0000-0000-000000000000
NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY=TEST-00000000-0000-0000-0000-000000000000
MERCADO_PAGO_WEBHOOK_SECRET=whsec_test_123456789abcdef123456789abcdef

# Para obter credenciais reais do Mercado Pago:
# 1. Crie uma conta no Mercado Pago (https://www.mercadopago.com.br)
# 2. Acesse o painel de desenvolvedores (https://www.mercadopago.com.br/developers)
# 3. Crie uma aplicação
# 4. Obtenha suas credenciais de produção
# 5. Substitua as credenciais de teste pelas de produção neste arquivo

# Importante: Em produção, você deve configurar o webhook para receber notificações:
# URL do webhook: https://seu-dominio.com/api/webhooks/mercadopago
