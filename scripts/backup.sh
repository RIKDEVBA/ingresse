#!/bin/bash

# Script de backup para o Pirata Festival
# Faz backup do banco de dados e envia para o Backblaze B2

# Configurações
BACKUP_DIR="/var/backups/pirata-festival"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="pirata_festival"
DB_USER="pirata_user"
BACKUP_FILE="$BACKUP_DIR/backup_$DATE.sql.gz"
LOG_FILE="/var/log/pirata-festival/backup.log"

# Função de logging
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" >> "$LOG_FILE"
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1"
}

# Criar diretórios se não existirem
mkdir -p "$BACKUP_DIR"
mkdir -p "$(dirname "$LOG_FILE")"

# Iniciar backup
log "Iniciando backup do banco de dados..."

# Verificar se pg_dump está disponível
if ! command -v pg_dump &> /dev/null; then
    log "ERRO: pg_dump não encontrado. Por favor, instale o cliente PostgreSQL."
    exit 1
fi

# Criar backup do banco de dados
log "Criando dump do banco de dados..."
if PGPASSWORD="$DB_PASSWORD" pg_dump -U "$DB_USER" "$DB_NAME" | gzip > "$BACKUP_FILE"; then
    log "Backup criado com sucesso: $BACKUP_FILE"
else
    log "ERRO: Falha ao criar backup do banco de dados"
    exit 1
fi

# Verificar tamanho do backup
BACKUP_SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
log "Tamanho do backup: $BACKUP_SIZE"

# Upload para B2 (se configurado)
if [ -n "$B2_KEY_ID" ] && [ -n "$B2_APPLICATION_KEY" ] && [ -n "$B2_BUCKET" ]; then
    log "Iniciando upload para Backblaze B2..."
    
    # Autenticar no B2
    if b2 authorize-account "$B2_KEY_ID" "$B2_APPLICATION_KEY"; then
        # Upload do arquivo
        if b2 upload-file "$B2_BUCKET" "$BACKUP_FILE" "backups/$(basename "$BACKUP_FILE")"; then
            log "Upload para B2 concluído com sucesso"
            
            # Remover backup local após upload bem-sucedido
            if [ "$KEEP_LOCAL" != "true" ]; then
                rm "$BACKUP_FILE"
                log "Backup local removido"
            fi
        else
            log "ERRO: Falha no upload para B2"
            exit 1
        fi
    else
        log "ERRO: Falha na autenticação com Backblaze B2"
        exit 1
    fi
else
    log "B2 não configurado, mantendo backup apenas localmente"
fi

# Limpeza de backups antigos (manter últimos 7 dias)
if [ "$KEEP_LOCAL" = "true" ]; then
    log "Limpando backups antigos..."
    find "$BACKUP_DIR" -name "backup_*.sql.gz" -mtime +7 -delete
fi

log "Backup concluído com sucesso"
exit 0
