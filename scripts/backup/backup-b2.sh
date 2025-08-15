#!/bin/bash

# =============================================================================
# SCRIPT DE BACKUP PARA PIRATA FESTIVAL (Ambiente Local de Desenvolvimento)
# =============================================================================
# Este script cria um backup do banco PostgreSQL e faz upload para Backblaze B2
# Adaptado para funcionar em ambiente de desenvolvimento local

# --- CONFIGURAÇÕES (EDITE ESTAS VARIÁVEIS) ---
DB_NAME="pirata_festival_db"           # Nome do seu banco local
DB_USER="postgres"                     # Usuário PostgreSQL local
DB_HOST="localhost"                    # Host do banco
DB_PORT="5432"                         # Porta do PostgreSQL
B2_BUCKET_NAME="pirata-festival-backups" # Nome do seu bucket B2

# --- CONFIGURAÇÕES AVANÇADAS ---
BACKUP_DIR="./temp-backups"            # Pasta temporária para backups
MAX_RETRIES=3                          # Tentativas de upload
DATE=$(date +"%Y-%m-%d_%H-%M-%S")
FILENAME="backup-local-$DATE.sql.gz"
FILEPATH="$BACKUP_DIR/$FILENAME"

# --- FUNÇÕES AUXILIARES ---
log_info() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] INFO: $1"
}

log_error() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] ERROR: $1" >&2
}

cleanup() {
    log_info "Limpando arquivos temporários..."
    if [ -f "$FILEPATH" ]; then
        rm "$FILEPATH"
        log_info "Arquivo $FILEPATH removido"
    fi
    if [ -d "$BACKUP_DIR" ] && [ -z "$(ls -A $BACKUP_DIR)" ]; then
        rmdir "$BACKUP_DIR"
        log_info "Diretório temporário removido"
    fi
}

# --- VERIFICAÇÕES INICIAIS ---
log_info "=== INICIANDO BACKUP DO PIRATA FESTIVAL ==="
log_info "Banco: $DB_NAME@$DB_HOST:$DB_PORT"
log_info "Usuário: $DB_USER"
log_info "Bucket B2: $B2_BUCKET_NAME"

# Verificar se pg_dump está disponível
if ! command -v pg_dump &> /dev/null; then
    log_error "pg_dump não encontrado. Instale o PostgreSQL client."
    exit 1
fi

# Verificar se b2 CLI está disponível
if ! command -v b2 &> /dev/null; then
    log_error "b2 CLI não encontrado. Instale com: pip3 install b2"
    exit 1
fi

# Verificar se B2 está autorizado
if ! b2 account get > /dev/null 2>&1; then
    log_error "B2 não autorizado. Execute: b2 authorize-account KEY_ID APPLICATION_KEY"
    exit 1
fi

# --- CRIAR DIRETÓRIO TEMPORÁRIO ---
mkdir -p "$BACKUP_DIR"

# --- CRIAR BACKUP DO BANCO ---
log_info "Iniciando dump do banco de dados..."

# Usar PGPASSWORD se definida, senão perguntar pela senha
if [ -z "$PGPASSWORD" ]; then
    log_info "Dica: Defina PGPASSWORD=sua_senha como variável de ambiente para evitar prompt"
fi

pg_dump -U "$DB_USER" -h "$DB_HOST" -p "$DB_PORT" "$DB_NAME" 2>/dev/null | gzip > "$FILEPATH"

# Verificar se o backup foi criado com sucesso
if [ ! -f "$FILEPATH" ]; then
    log_error "Falha ao criar o backup do banco de dados"
    cleanup
    exit 1
fi

# Verificar se o arquivo não está vazio
if [ ! -s "$FILEPATH" ]; then
    log_error "Backup criado mas está vazio. Verifique as credenciais do banco."
    cleanup
    exit 1
fi

BACKUP_SIZE=$(du -h "$FILEPATH" | cut -f1)
log_info "Backup criado com sucesso: $FILENAME ($BACKUP_SIZE)"

# --- UPLOAD PARA BACKBLAZE B2 ---
log_info "Iniciando upload para Backblaze B2..."

# Tentar upload com retry
RETRY_COUNT=0
UPLOAD_SUCCESS=false

while [ $RETRY_COUNT -lt $MAX_RETRIES ] && [ "$UPLOAD_SUCCESS" = false ]; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    log_info "Tentativa de upload $RETRY_COUNT/$MAX_RETRIES..."
    
    if b2 upload-file "$B2_BUCKET_NAME" "$FILEPATH" "$FILENAME"; then
        UPLOAD_SUCCESS=true
        log_info "Upload concluído com sucesso!"
    else
        log_error "Falha no upload (tentativa $RETRY_COUNT)"
        if [ $RETRY_COUNT -lt $MAX_RETRIES ]; then
            log_info "Aguardando 5 segundos antes da próxima tentativa..."
            sleep 5
        fi
    fi
done

if [ "$UPLOAD_SUCCESS" = false ]; then
    log_error "Falha no upload após $MAX_RETRIES tentativas"
    cleanup
    exit 1
fi

# --- LIMPEZA E FINALIZAÇÃO ---
cleanup
log_info "=== BACKUP CONCLUÍDO COM SUCESSO ==="
log_info "Arquivo: $FILENAME"
log_info "Tamanho: $BACKUP_SIZE"
log_info "Bucket: $B2_BUCKET_NAME"

exit 0
