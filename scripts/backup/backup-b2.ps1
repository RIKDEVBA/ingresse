# =============================================================================
# SCRIPT DE BACKUP PARA PIRATA FESTIVAL - WINDOWS (PowerShell)
# =============================================================================
# Versão Windows do script de backup para desenvolvimento local

param(
    [string]$DbName = $env:DATABASE_NAME,
    [string]$DbUser = $env:DATABASE_USER, 
    [string]$DbHost = $env:DATABASE_HOST,
    [string]$DbPort = $env:DATABASE_PORT,
    [string]$BucketName = $env:B2_BUCKET,
    [string]$BackupId = $env:BACKUP_ID
)

# Valores padrão se não fornecidos
if (-not $DbName) { $DbName = "ingresse" }
if (-not $DbUser) { $DbUser = "postgres" }
if (-not $DbHost) { $DbHost = "localhost" }
if (-not $DbPort) { $DbPort = "5432" }
if (-not $BucketName) { $BucketName = "pirata-festival-backups" }

# --- CONFIGURAÇÕES ---
$BackupDir = Join-Path $PWD "temp-backups"
$Date = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$FileName = "backup-$Date.sql.gz"
$FilePath = Join-Path $BackupDir $FileName
$TempSqlFile = Join-Path $BackupDir "temp_dump.sql"

# --- FUNÇÕES ---
function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    Write-Output "[$Timestamp] $Level`: $Message"
}

function Test-Command {
    param([string]$Command)
    try {
        Get-Command $Command -ErrorAction Stop | Out-Null
        return $true
    } catch {
        return $false
    }
}

function Exit-WithError {
    param([string]$Message, [int]$Code = 1)
    Write-Log $Message "ERROR"
    # Limpar arquivos temporários
    if (Test-Path $TempSqlFile) { Remove-Item $TempSqlFile -Force -ErrorAction SilentlyContinue }
    if (Test-Path $FilePath) { Remove-Item $FilePath -Force -ErrorAction SilentlyContinue }
    if (Test-Path $BackupDir) { 
        $items = Get-ChildItem $BackupDir -ErrorAction SilentlyContinue
        if ($items.Count -eq 0) {
            Remove-Item $BackupDir -Force -ErrorAction SilentlyContinue
        }
    }
    exit $Code
}

# --- VERIFICAÇÕES INICIAIS ---
Write-Log "=== INICIANDO BACKUP DO PIRATA FESTIVAL ===" 
Write-Log "Banco: $DbName@$DbHost`:$DbPort"
Write-Log "Usuário: $DbUser"
Write-Log "Bucket B2: $BucketName"
if ($BackupId) { Write-Log "Backup ID: $BackupId" }

# Verificar pg_dump
if (-not (Test-Command "pg_dump")) {
    Exit-WithError "pg_dump não encontrado. Instale o PostgreSQL client e adicione ao PATH"
}
Write-Log "pg_dump encontrado ✓"

# Verificar credenciais B2 via variáveis de ambiente
if (-not $env:B2_KEY_ID -or -not $env:B2_APPLICATION_KEY) {
    Exit-WithError "Credenciais B2 não encontradas. Configure B2_KEY_ID e B2_APPLICATION_KEY"
}
Write-Log "Credenciais B2 encontradas ✓"

# Verificar se b2 está disponível
if (-not (Test-Command "b2")) {
    Write-Log "b2 CLI não encontrado no PATH. Tentando instalar..." "WARN"
    try {
        if (Test-Command "pip3") {
            pip3 install b2 --quiet
        } elseif (Test-Command "pip") {
            pip install b2 --quiet
        } else {
            Exit-WithError "pip não encontrado. Instale o b2 CLI manualmente: pip install b2"
        }
    } catch {
        Exit-WithError "Falha ao instalar b2 CLI: $_"
    }
}

# Autorizar B2 usando variáveis de ambiente
Write-Log "Autorizando com Backblaze B2..."
try {
    $authResult = b2 authorize-account $env:B2_KEY_ID $env:B2_APPLICATION_KEY 2>&1
    if ($LASTEXITCODE -ne 0) {
        Exit-WithError "Falha na autorização B2: $authResult"
    }
    Write-Log "Autorização B2 bem-sucedida ✓"
} catch {
    Exit-WithError "Erro na autorização B2: $_"
}

# --- CRIAR BACKUP ---
Write-Log "Criando diretório temporário..."
try {
    if (-not (Test-Path $BackupDir)) {
        New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null
    }
} catch {
    Exit-WithError "Falha ao criar diretório temporário: $_"
}

Write-Log "Iniciando dump do banco de dados..."

# Definir variável de ambiente PGPASSWORD se fornecida
if ($env:PGPASSWORD) {
    Write-Log "Usando PGPASSWORD fornecida"
} else {
    Write-Log "AVISO: PGPASSWORD não definida - pode solicitar senha interativamente" "WARN"
}

# Executar pg_dump
$pgDumpArgs = @("-U", $DbUser, "-h", $DbHost, "-p", $DbPort, "-f", $TempSqlFile, $DbName)
try {
    Write-Log "Executando: pg_dump $($pgDumpArgs -join ' ')"
    $dumpProcess = Start-Process "pg_dump" -ArgumentList $pgDumpArgs -NoNewWindow -PassThru -Wait -RedirectStandardError "pg_dump_error.log"
    
    if ($dumpProcess.ExitCode -ne 0) {
        $errorContent = ""
        if (Test-Path "pg_dump_error.log") {
            $errorContent = Get-Content "pg_dump_error.log" -Raw
            Remove-Item "pg_dump_error.log" -Force -ErrorAction SilentlyContinue
        }
        Exit-WithError "pg_dump falhou (código $($dumpProcess.ExitCode)): $errorContent"
    }
    
    if (-not (Test-Path $TempSqlFile) -or (Get-Item $TempSqlFile).Length -eq 0) {
        Exit-WithError "Arquivo de dump não foi criado ou está vazio"
    }
    
    $sqlSize = [math]::Round((Get-Item $TempSqlFile).Length / 1MB, 2)
    Write-Log "Dump criado: $sqlSize MB"
    
} catch {
    Exit-WithError "Erro ao executar pg_dump: $_"
} finally {
    if (Test-Path "pg_dump_error.log") {
        Remove-Item "pg_dump_error.log" -Force -ErrorAction SilentlyContinue
    }
}

# Comprimir arquivo usando .NET (mais confiável que gzip externo)
Write-Log "Comprimindo arquivo..."
try {
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [System.IO.Compression.ZipFile]::CreateFromDirectory($BackupDir, "$BackupDir.temp", [System.IO.Compression.CompressionLevel]::Optimal, $false)
    
    # Método alternativo usando GZip stream
    $sqlBytes = [System.IO.File]::ReadAllBytes($TempSqlFile)
    $gzipStream = [System.IO.File]::Create($FilePath)
    $gzipCompressor = New-Object System.IO.Compression.GZipStream($gzipStream, [System.IO.Compression.CompressionMode]::Compress)
    $gzipCompressor.Write($sqlBytes, 0, $sqlBytes.Length)
    $gzipCompressor.Close()
    $gzipStream.Close()
    
    # Limpar arquivo SQL temporário
    Remove-Item $TempSqlFile -Force
    
    $compressedSize = [math]::Round((Get-Item $FilePath).Length / 1MB, 2)
    Write-Log "Arquivo comprimido: $compressedSize MB"
    
} catch {
    Exit-WithError "Erro na compressão: $_"
}

# --- UPLOAD PARA B2 ---
Write-Log "Iniciando upload para Backblaze B2..."

$MaxRetries = 3
$RetryCount = 0
$UploadSuccess = $false

while ($RetryCount -lt $MaxRetries -and -not $UploadSuccess) {
    $RetryCount++
    Write-Log "Tentativa de upload $RetryCount/$MaxRetries..."
    
    try {
        $uploadArgs = @("upload-file", $BucketName, $FilePath, $FileName)
        $uploadResult = & b2 @uploadArgs 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            $UploadSuccess = $true
            Write-Log "Upload bem-sucedido para B2! ✓"
            Write-Log "Upload para B2 bem-sucedido: https://f002.backblazeb2.com/file/$BucketName/$FileName"
        } else {
            throw "Upload falhou (código $LASTEXITCODE): $uploadResult"
        }
    } catch {
        Write-Log "Falha no upload (tentativa $RetryCount): $_" "ERROR"
        if ($RetryCount -lt $MaxRetries) {
            Write-Log "Aguardando 5 segundos antes da próxima tentativa..."
            Start-Sleep 5
        }
    }
}

if (-not $UploadSuccess) {
    Exit-WithError "Falha no upload após $MaxRetries tentativas"
}

# --- RELATÓRIO FINAL ---
$finalSize = [math]::Round((Get-Item $FilePath).Length / 1MB, 2)

Write-Log "=== BACKUP CONCLUÍDO COM SUCESSO ==="
Write-Output "Arquivo de backup: $FileName"
Write-Output "Tamanho do arquivo: $finalSize MB"
Write-Log "Bucket: $BucketName"

# --- LIMPEZA ---
Write-Log "Limpando arquivos temporários..."
Remove-Item $FilePath -Force -ErrorAction SilentlyContinue
if (Test-Path $BackupDir) {
    $items = Get-ChildItem $BackupDir -ErrorAction SilentlyContinue
    if ($items.Count -eq 0) {
        Remove-Item $BackupDir -Force -ErrorAction SilentlyContinue
    }
}

Write-Log "Limpeza concluída ✓"
exit 0
