# Checklist de Produção do Pirata Festival

## 1. Backup do Banco de Dados ⚠️
- [ ] Backup automático configurado e testado
- [ ] Scripts de backup executando corretamente
- [ ] Backups sendo enviados para B2 com sucesso
- [ ] Teste de restauração realizado

## 2. Configurações de Segurança 🔒
- [ ] Todas as senhas são fortes e únicas
- [ ] Variáveis de ambiente configuradas corretamente
- [ ] Firewall ativado e configurado
- [ ] Fail2ban instalado e funcionando
- [ ] SSL/HTTPS configurado e ativo
- [ ] Headers de segurança configurados no Nginx

## 3. Monitoramento 📊
- [ ] PM2 configurado com logs
- [ ] Sistema de alertas configurado
- [ ] Monitoramento de recursos ativo
- [ ] Logs sendo rotacionados corretamente

## 4. Performance ⚡
- [ ] Compressão gzip ativada
- [ ] Cache de assets estáticos configurado
- [ ] Otimização de imagens realizada
- [ ] Configurações do Node.js otimizadas

## 5. Infraestrutura 🏗️
- [ ] CPU e memória adequados
- [ ] Espaço em disco suficiente
- [ ] Backups externos configurados
- [ ] DNS configurado corretamente

## 6. Mercado Pago 💳
- [ ] Credenciais de produção configuradas
- [ ] Webhooks configurados
- [ ] IPN configurado e testado
- [ ] Notificações de pagamento testadas

## 7. Documentação 📚
- [ ] Procedimentos de deploy documentados
- [ ] Procedimentos de backup documentados
- [ ] Procedimentos de recuperação documentados
- [ ] Contatos de emergência atualizados

## 8. Testes Finais 🧪
- [ ] Fluxo de compra testado
- [ ] Notificações funcionando
- [ ] Sistema de backup testado
- [ ] Recuperação de falhas testada
- [ ] Load testing realizado

## 9. Contingência 🚨
- [ ] Plano de rollback documentado
- [ ] Procedimentos de emergência definidos
- [ ] Equipe de suporte preparada
- [ ] Contatos de emergência disponíveis

## 10. Compliance 📋
- [ ] Termos de uso atualizados
- [ ] Política de privacidade atualizada
- [ ] LGPD atendida
- [ ] Requisitos legais verificados

## Notas Importantes 📝

### Variáveis de Ambiente Críticas
```
DATABASE_URL=
MP_ACCESS_TOKEN=
MP_PUBLIC_KEY=
JWT_SECRET=
B2_KEY_ID=
B2_APPLICATION_KEY=
B2_BUCKET=
ADMIN_EMAIL=
ADMIN_PASSWORD=
```

### Comandos Importantes
```bash
# Verificar status
pm2 status

# Verificar logs
pm2 logs

# Reiniciar aplicação
pm2 restart pirata-festival

# Backup manual
./scripts/backup.sh

# Verificar SSL
certbot certificates
```

### Contatos de Emergência
- Suporte Técnico: XXXX-XXXX
- Responsável BD: XXXX-XXXX
- Mercado Pago: XXXX-XXXX

### URLs Importantes
- Admin: https://seu-dominio.com/admin
- Mercado Pago Dashboard: https://www.mercadopago.com.br/developers/panel
- Backblaze B2: https://secure.backblaze.com/b2_buckets.htm
