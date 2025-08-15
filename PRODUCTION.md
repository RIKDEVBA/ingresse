# Guia de Instalação em Produção - Pirata Festival

Este guia detalha os passos necessários para instalar e configurar o sistema de ingressos do Pirata Festival em um servidor VPS.

## Requisitos do Sistema

### Software Base
- Node.js v18.x ou superior
- PostgreSQL 14.x ou superior
- Nginx
- PM2 (gerenciador de processos Node.js)
- Git
- Python 3.x (para scripts de backup)

### Hardware Recomendado (VPS)
- CPU: 2 cores mínimo
- RAM: 4GB mínimo
- Armazenamento: 30GB SSD mínimo
- SO: Ubuntu 22.04 LTS

## 1. Preparação do Servidor

```bash
# Atualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar dependências básicas
sudo apt install -y curl git build-essential nginx python3 python3-pip

# Instalar Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Instalar PM2 globalmente
sudo npm install -y pm2 -g

# Instalar PostgreSQL
sudo apt install -y postgresql postgresql-contrib
```

## 2. Configuração do PostgreSQL

```bash
# Acessar o PostgreSQL
sudo -u postgres psql

# Criar banco de dados e usuário (dentro do psql)
CREATE DATABASE pirata_festival;
CREATE USER pirata_user WITH ENCRYPTED PASSWORD 'sua_senha_forte';
GRANT ALL PRIVILEGES ON DATABASE pirata_festival TO pirata_user;
\q

# Ajustar configurações de autenticação
sudo nano /etc/postgresql/14/main/pg_hba.conf
# Adicionar linha:
# host    pirata_festival    pirata_user    127.0.0.1/32    md5

# Reiniciar PostgreSQL
sudo systemctl restart postgresql
```

## 3. Configuração do Projeto

```bash
# Criar diretório da aplicação
sudo mkdir -p /var/www/pirata-festival
sudo chown $USER:$USER /var/www/pirata-festival

# Clonar o repositório
cd /var/www/pirata-festival
git clone https://github.com/seu-usuario/ingresse.git .

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
nano .env

# Executar migrações do banco de dados
npx prisma migrate deploy

# Construir o projeto
npm run build
```

## 4. Configuração do PM2

```bash
# Criar arquivo de configuração do PM2
nano ecosystem.config.js
```

Conteúdo do `ecosystem.config.js`:
```javascript
module.exports = {
  apps: [{
    name: 'pirata-festival',
    script: 'npm',
    args: 'start',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    max_memory_restart: '1G',
    error_file: '/var/log/pm2/pirata-error.log',
    out_file: '/var/log/pm2/pirata-out.log',
    time: true
  }]
}
```

```bash
# Criar diretório de logs
sudo mkdir -p /var/log/pm2
sudo chown -R $USER:$USER /var/log/pm2

# Iniciar aplicação com PM2
pm2 start ecosystem.config.js

# Configurar PM2 para iniciar com o sistema
pm2 startup
pm2 save
```

## 5. Configuração do Nginx

```bash
# Criar configuração do site
sudo nano /etc/nginx/sites-available/pirata-festival

# Conteúdo do arquivo:
server {
    listen 80;
    server_name seu-dominio.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Configuração para cache de assets estáticos
    location /_next/static/ {
        alias /var/www/pirata-festival/.next/static/;
        expires 365d;
        access_log off;
    }
}

# Ativar o site
sudo ln -s /etc/nginx/sites-available/pirata-festival /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 6. Configuração de SSL (Let's Encrypt)

```bash
# Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obter certificado SSL
sudo certbot --nginx -d seu-dominio.com

# Certificado será renovado automaticamente
```

## 7. Scripts de Backup

```bash
# Instalar cliente B2 para backups
pip3 install b2

# Configurar backup automático (opcional)
sudo crontab -e

# Adicionar linha para backup diário às 3am:
0 3 * * * /var/www/pirata-festival/scripts/backup.sh >> /var/log/backup.log 2>&1
```

## 8. Monitoramento

```bash
# Instalar ferramentas de monitoramento
pm2 install pm2-logrotate
pm2 set pm2-logrotate:retain 7
pm2 set pm2-logrotate:max_size 10M

# Visualizar logs em tempo real
pm2 logs pirata-festival
```

## 9. Segurança

```bash
# Configurar firewall
sudo ufw allow ssh
sudo ufw allow http
sudo ufw allow https
sudo ufw enable

# Instalar fail2ban
sudo apt install -y fail2ban
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
sudo systemctl restart fail2ban
```

## Variáveis de Ambiente Necessárias

```env
# Banco de Dados
DATABASE_URL="postgresql://pirata_user:sua_senha_forte@localhost:5432/pirata_festival"

# Mercado Pago
MP_ACCESS_TOKEN="seu_token_mp"
MP_PUBLIC_KEY="sua_chave_publica_mp"

# JWT (gerar com: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
JWT_SECRET="sua_chave_secreta"

# Backblaze B2 (para backups)
B2_KEY_ID="seu_key_id"
B2_APPLICATION_KEY="sua_app_key"
B2_BUCKET="seu_bucket"

# Admin
ADMIN_EMAIL="admin@exemplo.com"
ADMIN_PASSWORD="senha_forte_admin"
```

## Manutenção

### Atualização do Sistema

```bash
# Atualizar código
cd /var/www/pirata-festival
git pull

# Instalar novas dependências
npm install

# Executar migrações pendentes
npx prisma migrate deploy

# Reconstruir aplicação
npm run build

# Reiniciar aplicação
pm2 restart pirata-festival
```

### Monitoramento de Logs

```bash
# Ver logs da aplicação
pm2 logs pirata-festival

# Ver logs do Nginx
sudo tail -f /var/log/nginx/error.log

# Ver logs do sistema
sudo journalctl -u nginx
sudo journalctl -u postgresql
```

### Backup Manual

```bash
# Executar backup manual
cd /var/www/pirata-festival
./scripts/backup.sh
```

## Resolução de Problemas

### Problemas Comuns

1. **Aplicação não inicia**
   ```bash
   # Verificar logs
   pm2 logs pirata-festival
   # Verificar status
   pm2 show pirata-festival
   ```

2. **Problemas de banco de dados**
   ```bash
   # Verificar status do PostgreSQL
   sudo systemctl status postgresql
   # Verificar logs
   sudo tail -f /var/log/postgresql/postgresql-14-main.log
   ```

3. **Problemas de SSL**
   ```bash
   # Verificar status do certificado
   sudo certbot certificates
   # Renovar manualmente
   sudo certbot renew --dry-run
   ```

### Comandos Úteis

```bash
# Reiniciar todos os serviços
sudo systemctl restart postgresql
sudo systemctl restart nginx
pm2 restart pirata-festival

# Limpar cache do Nginx
sudo rm -rf /var/cache/nginx/*

# Verificar uso de recursos
pm2 monit
htop
df -h
```
