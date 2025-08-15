#!/bin/bash

# Script de Instalação do Pirata Festival em Produção
# Executar como root ou com sudo

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}Iniciando instalação do Pirata Festival...${NC}"

# Verificar se está rodando como root
if [ "$EUID" -ne 0 ]; then 
  echo -e "${RED}Por favor, execute como root ou com sudo${NC}"
  exit 1
fi

# Atualizar sistema
echo -e "${YELLOW}Atualizando sistema...${NC}"
apt update && apt upgrade -y

# Instalar dependências
echo -e "${YELLOW}Instalando dependências...${NC}"
apt install -y curl git build-essential nginx python3 python3-pip postgresql postgresql-contrib

# Instalar Node.js
echo -e "${YELLOW}Instalando Node.js...${NC}"
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Instalar PM2
echo -e "${YELLOW}Instalando PM2...${NC}"
npm install -y pm2 -g

# Configurar PostgreSQL
echo -e "${YELLOW}Configurando PostgreSQL...${NC}"
sudo -u postgres psql -c "CREATE DATABASE pirata_festival;"
sudo -u postgres psql -c "CREATE USER pirata_user WITH ENCRYPTED PASSWORD 'CHANGE_THIS_PASSWORD';"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE pirata_festival TO pirata_user;"

# Criar diretório da aplicação
echo -e "${YELLOW}Criando diretório da aplicação...${NC}"
mkdir -p /var/www/pirata-festival
chown -R $SUDO_USER:$SUDO_USER /var/www/pirata-festival

# Criar diretório para logs
mkdir -p /var/log/pm2
chown -R $SUDO_USER:$SUDO_USER /var/log/pm2

# Configurar Nginx
echo -e "${YELLOW}Configurando Nginx...${NC}"
cat > /etc/nginx/sites-available/pirata-festival << 'EOF'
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

    location /_next/static/ {
        alias /var/www/pirata-festival/.next/static/;
        expires 365d;
        access_log off;
    }
}
EOF

ln -s /etc/nginx/sites-available/pirata-festival /etc/nginx/sites-enabled/
nginx -t && systemctl restart nginx

# Instalar Certbot
echo -e "${YELLOW}Instalando Certbot...${NC}"
apt install -y certbot python3-certbot-nginx

# Configurar Firewall
echo -e "${YELLOW}Configurando Firewall...${NC}"
ufw allow ssh
ufw allow http
ufw allow https
echo "y" | ufw enable

# Instalar Fail2ban
echo -e "${YELLOW}Instalando Fail2ban...${NC}"
apt install -y fail2ban
cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
systemctl restart fail2ban

# Instruções finais
echo -e "${GREEN}Instalação básica concluída!${NC}"
echo -e "${YELLOW}Próximos passos:${NC}"
echo "1. Clone seu repositório em /var/www/pirata-festival"
echo "2. Configure o arquivo .env com suas variáveis de ambiente"
echo "3. Execute 'npm install' e 'npm run build'"
echo "4. Configure o domínio no Nginx em /etc/nginx/sites-available/pirata-festival"
echo "5. Execute 'certbot --nginx' para configurar SSL"
echo "6. Inicie a aplicação com PM2: 'pm2 start ecosystem.config.js'"
echo "7. Mude a senha do banco de dados em /var/www/pirata-festival/.env"

echo -e "${GREEN}Instalação concluída com sucesso!${NC}"
