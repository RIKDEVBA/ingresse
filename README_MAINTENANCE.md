# Sistema de Manutenção do Pirata Festival

Este documento descreve a implementação completa do sistema de manutenção para o site do Pirata Festival.

## Funcionalidades Implementadas

1. **Modo de Manutenção Configurável**
   - Os administradores podem ativar/desativar o modo de manutenção
   - Personalização de título e mensagem
   - Configuração de contagem regressiva opcional

2. **Página de Manutenção com Contagem Regressiva**
   - Design profissional consistente com a identidade visual do festival
   - Contagem regressiva animada
   - Mensagem personalizável

3. **Acesso da Equipe via PIN**
   - Sistema de bypass por PIN para a equipe interna
   - Cookie de autenticação para manter o acesso

4. **Middleware para Controle de Acesso**
   - Redirecionamento automático para página de manutenção
   - Permissão de acesso para áreas administrativas
   - Verificação de cookies para bypass

## Estrutura de Arquivos

### Backend

- `prisma/schema.prisma`: Modelo de dados para configurações de manutenção
- `src/app/api/settings/status/route.ts`: API para verificar status de manutenção
- `src/app/api/settings/validate-pin/route.ts`: API para validação de PIN
- `src/app/api/admin/settings/maintenance/route.ts`: API para controle administrativo

### Frontend

- `src/app/manutencao/page.tsx`: Página de manutenção
- `src/components/maintenance/Countdown.tsx`: Componente de contagem regressiva
- `src/components/maintenance/MaintenancePage.tsx`: Template da página de manutenção
- `src/components/maintenance/MaintenanceCheck.tsx`: Verificação de status no cliente
- `src/app/admin/configuracoes/manutencao/page.tsx`: Interface administrativa

### Middleware

- `src/middleware.ts`: Middleware para controle de acesso e redirecionamento

## Fluxo de Funcionamento

1. Quando o administrador ativa o modo de manutenção:
   - As configurações são salvas no banco de dados
   - Um cookie `maintenance-mode-active` é definido via API de status

2. Quando um visitante acessa o site:
   - O middleware verifica o cookie de manutenção
   - Se o modo estiver ativo e o usuário não tiver bypass, é redirecionado para `/manutencao`
   - O componente `MaintenanceCheck` também verifica periodicamente o status

3. Na página de manutenção:
   - As configurações são carregadas do banco de dados
   - A contagem regressiva é exibida se configurada
   - Um botão "Acesso da Equipe" permite entrada via PIN

4. Quando um membro da equipe insere o PIN:
   - A API valida o PIN contra o armazenado no banco
   - Se correto, um cookie `maintenance-bypass` é definido
   - O usuário é redirecionado para o site normal

## Tratamento de Erros

- Erros de banco de dados são tratados para não bloquear o acesso ao site
- Em caso de falha na verificação, o site permanece acessível
- Os erros são registrados no console para depuração

## Considerações de Segurança

- O PIN é armazenado apenas no banco de dados, nunca enviado ao cliente
- Os cookies são configurados como HttpOnly para evitar acesso via JavaScript
- A validação é feita exclusivamente no servidor

---

Desenvolvido para o Pirata Festival - Agosto 2025
