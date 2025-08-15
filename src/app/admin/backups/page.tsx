'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  CloudArrowUpIcon, 
  DocumentDuplicateIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  InformationCircleIcon,
  CogIcon,
  KeyIcon,
  WifiIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import ConfirmationDialog from '@/components/ui/ConfirmationDialog';

interface BackupResult {
  success: boolean;
  message: string;
  details?: {
    fileName: string;
    fileSize: string;
    duration: string;
    timestamp: string;
    admin: string;
  };
  output?: string;
  error?: string;
  errorOutput?: string;
}

interface BackblazeConfig {
  id?: string;
  keyId: string;
  keyName: string;
  applicationKey: string;
  bucketName: string;
  endpoint: string;
  isActive: boolean;
  lastUpdated?: string;
}

interface BackupHistory {
  id: string;
  fileName: string;
  fileSize?: string;
  duration?: string;
  status: string;
  startedAt: string;
  completedAt?: string;
  createdBy: string;
  errorMessage?: string;
  b2Uploaded: boolean;
  b2Url?: string;
}

interface BackupStats {
  total: number;
  success: number;
  failed: number;
  lastSuccess?: string;
}

export default function BackupPage() {
  console.log('BackupPage renderizando...');
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);
  const [backupResult, setBackupResult] = useState<BackupResult | null>(null);
  const [showOutput, setShowOutput] = useState(false);

  // Estados para limpeza do banco
  const [showCleanupConfirm, setShowCleanupConfirm] = useState(false);
  const [isCleaningDb, setIsCleaningDb] = useState(false);
  const [cleanupResult, setCleanupResult] = useState<{
    success: boolean;
    message: string;
    details?: {
      presalesDeleted: number;
      backupsDeleted: number;
      paymentsDeleted: number;
    };
    error?: string;
  } | null>(null);
  
  // Estados para configuração do Backblaze
  const [showConfig, setShowConfig] = useState(false);
  const [isLoadingConfig, setIsLoadingConfig] = useState(true);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [configResult, setConfigResult] = useState<{ success: boolean; message: string } | null>(null);
  const [config, setConfig] = useState<BackblazeConfig>({
    keyId: '',
    keyName: '',
    applicationKey: '',
    bucketName: '',
    endpoint: 'https://s3.us-west-002.backblazeb2.com',
    isActive: false
  });

  // Estados para histórico
  const [showHistory, setShowHistory] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [backupHistory, setBackupHistory] = useState<BackupHistory[]>([]);
  const [backupStats, setBackupStats] = useState<BackupStats>({
    total: 0,
    success: 0,
    failed: 0
  });

  // Estados para monitoramento
  const [connectionStatus, setConnectionStatus] = useState<'unknown' | 'connected' | 'disconnected'>('unknown');
  const [systemStatus, setSystemStatus] = useState<{
    pgdump: boolean;
    b2cli: boolean;
    python: boolean;
  }>({ pgdump: false, b2cli: false, python: false });

  // Carregar configurações do Backblaze ao abrir
  useEffect(() => {
    loadBackblazeConfig();
    loadBackupHistory();
    checkSystemRequirements();
  }, []);

  const checkSystemRequirements = async () => {
    try {
      const response = await fetch('/api/admin/backups/check-requirements', {
        method: 'GET',
        credentials: 'include',
      });

      if (response.ok) {
        const result = await response.json();
        setSystemStatus(result.requirements || { pgdump: false, b2cli: false, python: false });
      }
    } catch (error) {
      console.error('Erro ao verificar requisitos:', error);
    }
  };

  // Carregar configurações do Backblaze ao abrir
  useEffect(() => {
    loadBackblazeConfig();
    loadBackupHistory();
  }, []);

  const loadBackblazeConfig = async () => {
    try {
      setIsLoadingConfig(true);
      const response = await fetch('/api/admin/backblaze/config', {
        method: 'GET',
        credentials: 'include',
      });

      const result = await response.json();
      if (result.success) {
        setConfig(result.config);
        
        // Verificar status da conexão se tiver configurações
        if (result.config.keyId && result.config.applicationKey && result.config.bucketName) {
          checkConnectionStatus();
        }
      }
    } catch (error) {
      console.error('Erro ao carregar configurações B2:', error);
    } finally {
      setIsLoadingConfig(false);
    }
  };

  const loadBackupHistory = async () => {
    try {
      setIsLoadingHistory(true);
      const response = await fetch('/api/admin/backups/history?limit=10', {
        method: 'GET',
        credentials: 'include',
      });

      const result = await response.json();
      if (result.success) {
        setBackupHistory(result.data.backups);
        setBackupStats(result.data.stats);
      }
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const checkConnectionStatus = async () => {
    if (!config.keyId || !config.applicationKey || !config.bucketName) {
      setConnectionStatus('unknown');
      return;
    }

    try {
      const response = await fetch('/api/admin/backblaze/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          keyId: config.keyId,
          applicationKey: config.applicationKey,
          bucketName: config.bucketName
        })
      });

      const result = await response.json();
      setConnectionStatus(result.success ? 'connected' : 'disconnected');
    } catch (error) {
      setConnectionStatus('disconnected');
    }
  };

  const saveBackblazeConfig = async () => {
    try {
      setIsSavingConfig(true);
      setConfigResult(null);

      const response = await fetch('/api/admin/backblaze/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(config)
      });

      const result = await response.json();
      setConfigResult(result);

      if (result.success) {
        setConfig(result.config);
        console.log('✅ Configurações B2 salvas');
        
        // Verificar conexão após salvar
        setTimeout(checkConnectionStatus, 1000);
      }
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      setConfigResult({
        success: false,
        message: 'Erro de conexão com o servidor'
      });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const testBackblazeConnection = async () => {
    try {
      setIsTestingConnection(true);
      setConfigResult(null);

      const response = await fetch('/api/admin/backblaze/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          keyId: config.keyId,
          applicationKey: config.applicationKey,
          bucketName: config.bucketName
        })
      });

      const result = await response.json();
      setConfigResult(result);
      setConnectionStatus(result.success ? 'connected' : 'disconnected');
    } catch (error) {
      console.error('Erro ao testar conexão:', error);
      setConfigResult({
        success: false,
        message: 'Erro de conexão com o servidor'
      });
      setConnectionStatus('disconnected');
    } finally {
      setIsTestingConnection(false);
    }
  };

  const createBackup = async () => {
    setIsCreatingBackup(true);
    setBackupResult(null);

    try {
      const response = await fetch('/api/admin/backups/create', {
        method: 'POST',
        credentials: 'include',
      });

      const result: BackupResult = await response.json();
      setBackupResult(result);
      
      if (result.success) {
        console.log('✅ Backup criado:', result.details);
        
        // Recarregar histórico após backup bem-sucedido
        setTimeout(() => {
          loadBackupHistory();
          checkConnectionStatus();
        }, 1000);
      } else {
        console.error('❌ Erro no backup:', result.error);
      }

    } catch (error) {
      console.error('Erro na requisição:', error);
      setBackupResult({
        success: false,
        message: 'Erro de conexão com o servidor',
        error: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    } finally {
      setIsCreatingBackup(false);
    }
  };

  // Log o estado atual do modal sempre que mudar
  useEffect(() => {
    console.log('Estado do modal mudou:', { showCleanupConfirm, isCleaningDb });
  }, [showCleanupConfirm, isCleaningDb]);

  return (
    <>
      {/* Modal de Confirmação de Limpeza */}
      <ConfirmationDialog
        open={showCleanupConfirm}
        title="⚠️ ATENÇÃO: Limpeza Total do Banco de Dados"
        message={`
          ⚠️ AVISO IMPORTANTE ⚠️
          
          Esta ação irá DELETAR PERMANENTEMENTE TODOS OS DADOS do banco, incluindo:
          - TODAS as pré-vendas (aprovadas e pendentes)
          - TODOS os registros de pagamento
          - TODOS os backups e logs do sistema
          
          Esta operação é IRREVERSÍVEL e resultará na PERDA TOTAL dos dados.
          Certifique-se de ter um backup recente antes de prosseguir.
        `}
        confirmPhrase="limpar-todos-os-dados-permanentemente"
        onClose={() => {
          console.log('Fechando modal');
          setShowCleanupConfirm(false);
          setCleanupResult(null);
        }}
        onConfirm={async () => {
          try {
            setIsCleaningDb(true);
            const response = await fetch('/api/admin/database/cleanup', {
              method: 'POST',
              credentials: 'include',
            });
            const result = await response.json();
            setCleanupResult(result);

            if (result.success) {
              setShowCleanupConfirm(false);
            }
          } catch (error) {
            setCleanupResult({
              success: false,
              message: 'Erro ao limpar banco de dados',
              error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
          } finally {
            setIsCleaningDb(false);
          }
        }}
        isProcessing={isCleaningDb}
        processMessage="Limpando banco..."
      />

      <div className="space-y-6">
        {/* Header */}
      <div className="border-b border-gray-200 pb-5">
        <Link 
          href="/admin"
          className="text-blue-600 hover:text-blue-500 mb-4 inline-flex items-center text-sm"
        >
          ← Voltar ao Dashboard
        </Link>
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
              🗄️ Backup & Restauração
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Gerencie backups do banco de dados do Pirata Festival
            </p>
          </div>
          <button
            onClick={() => {
              console.log('Clicou no botão de limpar');
              console.log('Estado atual de showCleanupConfirm:', showCleanupConfirm);
              setShowCleanupConfirm(true);
              console.log('Novo estado de showCleanupConfirm:', true);
            }}
            className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-red-700 rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
          >
            <TrashIcon className="h-4 w-4 mr-2" />
            Limpar Todo o Banco ⚠️
          </button>
        </div>
      </div>

      {/* Modal de Confirmação de Limpeza */}
      <ConfirmationDialog
        open={showCleanupConfirm}
        title="⚠️ ATENÇÃO: Limpeza Total do Banco de Dados"
        message={`
          ⚠️ AVISO IMPORTANTE ⚠️
          
          Esta ação irá DELETAR PERMANENTEMENTE TODOS OS DADOS do banco, incluindo:
          - TODAS as pré-vendas (aprovadas e pendentes)
          - TODOS os registros de pagamento
          - TODOS os backups e logs do sistema
          
          Esta operação é IRREVERSÍVEL e resultará na PERDA TOTAL dos dados.
          Certifique-se de ter um backup recente antes de prosseguir.
        `}
        confirmPhrase="limpar-todos-os-dados-permanentemente"
        onClose={() => {
          setShowCleanupConfirm(false);
          setCleanupResult(null);
        }}
        onConfirm={async () => {
          try {
            setIsCleaningDb(true);
            const response = await fetch('/api/admin/database/cleanup', {
              method: 'POST',
              credentials: 'include',
            });
            const result = await response.json();
            setCleanupResult(result);

            if (result.success) {
              setShowCleanupConfirm(false);
              // Recarregar dados se necessário
            }
          } catch (error) {
            setCleanupResult({
              success: false,
              message: 'Erro ao limpar banco de dados',
              error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
          } finally {
            setIsCleaningDb(false);
          }
        }}
        isProcessing={isCleaningDb}
        processMessage="Limpando banco..."
      />

      {/* Resultado da Limpeza */}
      {cleanupResult && !showCleanupConfirm && (
        <div className={`bg-white shadow rounded-lg p-6 border ${
          cleanupResult.success ? 'border-green-200' : 'border-red-200'
        }`}>
          <div className="flex items-start">
            {cleanupResult.success ? (
              <CheckCircleIcon className="h-6 w-6 text-green-600 mr-3 mt-0.5" />
            ) : (
              <ExclamationTriangleIcon className="h-6 w-6 text-red-600 mr-3 mt-0.5" />
            )}
            <div>
              <h3 className={`text-lg font-medium ${
                cleanupResult.success ? 'text-green-800' : 'text-red-800'
              }`}>
                {cleanupResult.success ? 'Limpeza Concluída' : 'Erro na Limpeza'}
              </h3>
              <p className={`mt-1 ${
                cleanupResult.success ? 'text-green-600' : 'text-red-600'
              }`}>
                {cleanupResult.message}
              </p>

              {cleanupResult.success && cleanupResult.details && (
                <div className="mt-3 grid grid-cols-3 gap-4">
                  <div className="p-3 bg-green-50 rounded-lg text-center">
                    <div className="text-sm font-medium text-green-800">Pré-vendas</div>
                    <div className="text-lg font-semibold text-green-600">
                      {cleanupResult.details.presalesDeleted}
                    </div>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg text-center">
                    <div className="text-sm font-medium text-green-800">Backups</div>
                    <div className="text-lg font-semibold text-green-600">
                      {cleanupResult.details.backupsDeleted}
                    </div>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg text-center">
                    <div className="text-sm font-medium text-green-800">Pagamentos</div>
                    <div className="text-lg font-semibold text-green-600">
                      {cleanupResult.details.paymentsDeleted}
                    </div>
                  </div>
                </div>
              )}

              {!cleanupResult.success && cleanupResult.error && (
                <div className="mt-3 p-3 bg-red-50 rounded-lg">
                  <pre className="text-sm text-red-700 whitespace-pre-wrap font-mono">
                    {cleanupResult.error}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Status dos Requisitos do Sistema */}
      <div className="bg-white shadow rounded-lg">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <CogIcon className="h-8 w-8 text-gray-400" />
              <div className="ml-3">
                <h3 className="text-lg font-medium text-gray-900">Requisitos do Sistema</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Verificação de dependências necessárias para backup
                </p>
              </div>
            </div>
            <button
              onClick={checkSystemRequirements}
              className="text-blue-600 hover:text-blue-500 text-sm font-medium"
            >
              🔄 Verificar Novamente
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* PostgreSQL Client */}
            <div className={`p-3 rounded-lg border ${
              systemStatus.pgdump 
                ? 'bg-green-50 border-green-200' 
                : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-2 ${
                  systemStatus.pgdump ? 'bg-green-500' : 'bg-red-500'
                }`}></div>
                <div className="text-sm font-medium text-gray-900">pg_dump</div>
              </div>
              <div className={`text-xs mt-1 ${
                systemStatus.pgdump ? 'text-green-600' : 'text-red-600'
              }`}>
                {systemStatus.pgdump ? 'Instalado' : 'Não encontrado'}
              </div>
            </div>

            {/* Python */}
            <div className={`p-3 rounded-lg border ${
              systemStatus.python 
                ? 'bg-green-50 border-green-200' 
                : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-2 ${
                  systemStatus.python ? 'bg-green-500' : 'bg-red-500'
                }`}></div>
                <div className="text-sm font-medium text-gray-900">Python</div>
              </div>
              <div className={`text-xs mt-1 ${
                systemStatus.python ? 'text-green-600' : 'text-red-600'
              }`}>
                {systemStatus.python ? 'Instalado' : 'Não encontrado'}
              </div>
            </div>

            {/* B2 CLI */}
            <div className={`p-3 rounded-lg border ${
              systemStatus.b2cli 
                ? 'bg-green-50 border-green-200' 
                : systemStatus.python 
                  ? 'bg-yellow-50 border-yellow-200'
                  : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-2 ${
                  systemStatus.b2cli ? 'bg-green-500' : 
                  systemStatus.python ? 'bg-yellow-500' : 'bg-red-500'
                }`}></div>
                <div className="text-sm font-medium text-gray-900">B2 CLI</div>
              </div>
              <div className={`text-xs mt-1 ${
                systemStatus.b2cli ? 'text-green-600' : 
                systemStatus.python ? 'text-yellow-600' : 'text-red-600'
              }`}>
                {systemStatus.b2cli ? 'Instalado' : 
                 systemStatus.python ? 'Pode instalar' : 'Python necessário'}
              </div>
            </div>

            {/* Status Geral */}
            <div className={`p-3 rounded-lg border ${
              systemStatus.pgdump && systemStatus.python && systemStatus.b2cli
                ? 'bg-green-50 border-green-200' 
                : 'bg-orange-50 border-orange-200'
            }`}>
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-2 ${
                  systemStatus.pgdump && systemStatus.python && systemStatus.b2cli
                    ? 'bg-green-500' : 'bg-orange-500'
                }`}></div>
                <div className="text-sm font-medium text-gray-900">Sistema</div>
              </div>
              <div className={`text-xs mt-1 ${
                systemStatus.pgdump && systemStatus.python && systemStatus.b2cli
                  ? 'text-green-600' : 'text-orange-600'
              }`}>
                {systemStatus.pgdump && systemStatus.python && systemStatus.b2cli
                  ? 'Pronto' : 'Configurar'}
              </div>
            </div>
          </div>

          {/* Instruções de Instalação */}
          {(!systemStatus.pgdump || !systemStatus.python || !systemStatus.b2cli) && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-800 mb-2">📥 Instruções de Instalação:</h4>
              <div className="text-sm text-blue-700 space-y-1">
                {!systemStatus.pgdump && (
                  <div>• <strong>PostgreSQL Client:</strong> Baixe em <a href="https://www.postgresql.org/download/" target="_blank" className="underline">postgresql.org/download</a> e adicione ao PATH</div>
                )}
                {!systemStatus.python && (
                  <div>• <strong>Python:</strong> Baixe em <a href="https://www.python.org/downloads/" target="_blank" className="underline">python.org/downloads</a></div>
                )}
                {!systemStatus.b2cli && systemStatus.python && (
                  <div>• <strong>B2 CLI:</strong> Execute <code className="bg-blue-100 px-1 rounded">pip install b2</code> no terminal</div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="bg-white shadow rounded-lg">
        <div className="p-6">
          <div className="flex items-center">
            <InformationCircleIcon className="h-8 w-8 text-blue-600" />
            <div className="ml-3">
              <h3 className="text-lg font-medium text-gray-900">Status do Sistema de Backup</h3>
              <p className="mt-1 text-sm text-gray-500">
                Monitoramento e estatísticas em tempo real
              </p>
            </div>
          </div>
          
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="text-sm font-medium text-blue-900">Ambiente</div>
              <div className="text-lg font-bold text-blue-700">
                {process.env.NODE_ENV === 'production' ? 'Produção' : 'Local Dev'}
              </div>
            </div>
            
            <div className={`p-3 rounded-lg ${
              connectionStatus === 'connected' ? 'bg-green-50' : 
              connectionStatus === 'disconnected' ? 'bg-red-50' : 'bg-gray-50'
            }`}>
              <div className={`text-sm font-medium ${
                connectionStatus === 'connected' ? 'text-green-900' : 
                connectionStatus === 'disconnected' ? 'text-red-900' : 'text-gray-900'
              }`}>
                Conexão B2
              </div>
              <div className={`text-lg font-bold flex items-center ${
                connectionStatus === 'connected' ? 'text-green-700' : 
                connectionStatus === 'disconnected' ? 'text-red-700' : 'text-gray-700'
              }`}>
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  connectionStatus === 'connected' ? 'bg-green-500' : 
                  connectionStatus === 'disconnected' ? 'bg-red-500' : 'bg-gray-500'
                }`}></div>
                {connectionStatus === 'connected' ? 'Online' : 
                 connectionStatus === 'disconnected' ? 'Offline' : 'Teste'}
              </div>
            </div>

            <div className="bg-purple-50 p-3 rounded-lg">
              <div className="text-sm font-medium text-purple-900">Total Backups</div>
              <div className="text-lg font-bold text-purple-700">{backupStats.total}</div>
            </div>
            
            <div className="bg-green-50 p-3 rounded-lg">
              <div className="text-sm font-medium text-green-900">Sucessos</div>
              <div className="text-lg font-bold text-green-700">{backupStats.success}</div>
            </div>
            
            <div className="bg-red-50 p-3 rounded-lg">
              <div className="text-sm font-medium text-red-900">Falhas</div>
              <div className="text-lg font-bold text-red-700">{backupStats.failed}</div>
            </div>
          </div>

          {/* Último Backup Bem-sucedido */}
          {backupStats.lastSuccess && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <div className="text-sm font-medium text-gray-600">Último backup bem-sucedido:</div>
              <div className="text-sm text-gray-800">
                {new Date(backupStats.lastSuccess).toLocaleString('pt-BR')} 
                <span className="ml-2 text-gray-500">
                  ({new Date(Date.now() - new Date(backupStats.lastSuccess).getTime()).toISOString().substr(11, 8)} atrás)
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Histórico de Backups */}
      <div className="bg-white shadow rounded-lg">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <ClockIcon className="h-8 w-8 text-gray-400" />
              <div className="ml-3">
                <h3 className="text-lg font-medium text-gray-900">Histórico de Backups</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Últimas execuções de backup
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setShowHistory(!showHistory);
                if (!showHistory && backupHistory.length === 0) {
                  loadBackupHistory();
                }
              }}
              className="text-blue-600 hover:text-blue-500 text-sm font-medium"
            >
              {showHistory ? 'Ocultar' : 'Ver Histórico'}
            </button>
          </div>

          {showHistory && (
            <div className="border-t pt-4">
              {isLoadingHistory ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
                  <span className="ml-3 text-gray-500">Carregando histórico...</span>
                </div>
              ) : backupHistory.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Nenhum backup foi executado ainda
                </div>
              ) : (
                <div className="space-y-3">
                  {backupHistory.map((backup) => (
                    <div key={backup.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <div className={`w-3 h-3 rounded-full mr-3 ${
                          backup.status === 'success' ? 'bg-green-500' : 
                          backup.status === 'failed' ? 'bg-red-500' : 'bg-yellow-500'
                        }`}></div>
                        <div>
                          <div className="font-medium text-gray-900">{backup.fileName}</div>
                          <div className="text-sm text-gray-500">
                            {new Date(backup.startedAt).toLocaleString('pt-BR')} • {backup.createdBy}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-sm font-medium ${
                          backup.status === 'success' ? 'text-green-600' : 
                          backup.status === 'failed' ? 'text-red-600' : 'text-yellow-600'
                        }`}>
                          {backup.status === 'success' ? 'Sucesso' : 
                           backup.status === 'failed' ? 'Falhou' : 'Em andamento'}
                        </div>
                        <div className="text-xs text-gray-500">
                          {backup.fileSize} • {backup.duration}
                          {backup.b2Uploaded && ' • ☁️ B2'}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {backupHistory.length > 0 && (
                    <button
                      onClick={loadBackupHistory}
                      className="w-full py-2 text-sm text-blue-600 hover:text-blue-500 border border-blue-200 rounded-md hover:bg-blue-50"
                    >
                      Atualizar Histórico
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Configuração do Backblaze B2 */}
      <div className="bg-white shadow rounded-lg">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <CogIcon className="h-8 w-8 text-gray-400" />
              <div className="ml-3">
                <h3 className="text-lg font-medium text-gray-900">Configuração do Backblaze B2</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Configure suas credenciais para upload de backups
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                config.isActive 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                <div className={`w-2 h-2 rounded-full mr-1 ${
                  config.isActive ? 'bg-green-500' : 'bg-gray-500'
                }`}></div>
                {config.isActive ? 'Ativo' : 'Inativo'}
              </div>
              <button
                onClick={() => setShowConfig(!showConfig)}
                className="text-blue-600 hover:text-blue-500 text-sm font-medium"
              >
                {showConfig ? 'Ocultar' : 'Configurar'}
              </button>
            </div>
          </div>

          {showConfig && (
            <div className="border-t pt-6">
              {isLoadingConfig ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
                  <span className="ml-3 text-gray-500">Carregando configurações...</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Key ID */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Key ID *
                    </label>
                    <input
                      type="text"
                      value={config.keyId}
                      onChange={(e) => setConfig({...config, keyId: e.target.value})}
                      placeholder="Exemplo: 0123456789abcdef"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Key Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Key Name *
                    </label>
                    <input
                      type="text"
                      value={config.keyName}
                      onChange={(e) => setConfig({...config, keyName: e.target.value})}
                      placeholder="Exemplo: backups-key"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Application Key */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Application Key *
                    </label>
                    <input
                      type="password"
                      value={config.applicationKey}
                      onChange={(e) => setConfig({...config, applicationKey: e.target.value})}
                      placeholder="Digite a Application Key"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Bucket Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nome do Bucket *
                    </label>
                    <input
                      type="text"
                      value={config.bucketName}
                      onChange={(e) => setConfig({...config, bucketName: e.target.value})}
                      placeholder="Exemplo: pirata-backups"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Endpoint */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Endpoint B2
                    </label>
                    <input
                      type="url"
                      value={config.endpoint}
                      onChange={(e) => setConfig({...config, endpoint: e.target.value})}
                      placeholder="https://s3.us-west-002.backblazeb2.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Status Ativo */}
                  <div className="md:col-span-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={config.isActive}
                        onChange={(e) => setConfig({...config, isActive: e.target.checked})}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        Ativar backup automático para Backblaze B2
                      </span>
                    </label>
                  </div>

                  {/* Botões de Ação */}
                  <div className="md:col-span-2 flex justify-between pt-4 border-t">
                    <button
                      onClick={testBackblazeConnection}
                      disabled={isTestingConnection || !config.keyId || !config.applicationKey || !config.bucketName}
                      className={`inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                        isTestingConnection || !config.keyId || !config.applicationKey || !config.bucketName
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-white text-gray-700 hover:bg-gray-50'
                      } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
                    >
                      {isTestingConnection ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-gray-600 mr-2"></div>
                          Testando...
                        </>
                      ) : (
                        <>
                          <WifiIcon className="h-4 w-4 mr-2" />
                          Testar Conexão
                        </>
                      )}
                    </button>

                    <button
                      onClick={saveBackblazeConfig}
                      disabled={isSavingConfig}
                      className={`inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white ${
                        isSavingConfig 
                          ? 'bg-gray-400 cursor-not-allowed' 
                          : 'bg-blue-600 hover:bg-blue-700'
                      } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
                    >
                      {isSavingConfig ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                          Salvando...
                        </>
                      ) : (
                        <>
                          <KeyIcon className="h-4 w-4 mr-2" />
                          Salvar Configurações
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Resultado da Configuração */}
              {configResult && (
                <div className="mt-6">
                  <div className={`rounded-md p-4 ${
                    configResult.success 
                      ? 'bg-green-50 border border-green-200' 
                      : 'bg-red-50 border border-red-200'
                  }`}>
                    <div className="flex items-start">
                      {configResult.success ? (
                        <CheckCircleIcon className="h-5 w-5 text-green-600 mr-2 mt-0.5" />
                      ) : (
                        <ExclamationTriangleIcon className="h-5 w-5 text-red-600 mr-2 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${
                          configResult.success ? 'text-green-800' : 'text-red-800'
                        }`}>
                          {configResult.message}
                        </p>
                        
                        {/* Mostrar detalhes do erro */}
                        {!configResult.success && (configResult as any).error && (
                          <div className="mt-2 p-2 bg-red-100 rounded text-xs text-red-700 font-mono">
                            {(configResult as any).error}
                          </div>
                        )}

                        {/* Mostrar detalhes do sucesso */}
                        {configResult.success && (configResult as any).details && (
                          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <span className="font-medium text-green-600">Key ID:</span>
                              <span className="ml-1 text-green-800">{(configResult as any).details.keyId}</span>
                            </div>
                            <div>
                              <span className="font-medium text-green-600">Bucket:</span>
                              <span className="ml-1 text-green-800">{(configResult as any).details.bucketName}</span>
                            </div>
                            <div>
                              <span className="font-medium text-green-600">Tipo:</span>
                              <span className="ml-1 text-green-800">{(configResult as any).details.bucketType || 'N/A'}</span>
                            </div>
                            <div>
                              <span className="font-medium text-green-600">Status:</span>
                              <span className="ml-1 text-green-800 capitalize">{(configResult as any).details.status}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Ação Principal - Criar Backup */}
      <div className="bg-white shadow rounded-lg">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <DocumentDuplicateIcon className="h-8 w-8 text-gray-400" />
              <div className="ml-3">
                <h3 className="text-lg font-medium text-gray-900">Backup Manual</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Criar um backup completo do banco de dados agora
                </p>
              </div>
            </div>
            <button
              onClick={createBackup}
              disabled={isCreatingBackup}
              className={`inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white ${
                isCreatingBackup 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-700'
              } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
            >
              {isCreatingBackup ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-2"></div>
                  Criando Backup...
                </>
              ) : (
                <>
                  <CloudArrowUpIcon className="h-5 w-5 mr-2" />
                  Criar Backup Completo
                </>
              )}
            </button>
          </div>

          {/* Resultado do Backup */}
          {backupResult && (
            <div className="mt-6">
              <div className={`rounded-md p-4 ${
                backupResult.success 
                  ? 'bg-green-50 border border-green-200' 
                  : 'bg-red-50 border border-red-200'
              }`}>
                <div className="flex items-start">
                  {backupResult.success ? (
                    <CheckCircleIcon className="h-6 w-6 text-green-600 mr-3 mt-0.5" />
                  ) : (
                    <ExclamationTriangleIcon className="h-6 w-6 text-red-600 mr-3 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <h4 className={`font-semibold ${
                      backupResult.success ? 'text-green-800' : 'text-red-800'
                    }`}>
                      {backupResult.success ? 'Backup Criado com Sucesso!' : 'Erro no Backup'}
                    </h4>
                    <p className={`mt-1 ${
                      backupResult.success ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {backupResult.message}
                    </p>

                    {/* Detalhes do sucesso */}
                    {backupResult.success && backupResult.details && (
                      <div className="mt-3 bg-white p-3 rounded border">
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <span className="font-medium text-gray-600">Arquivo:</span>
                            <span className="ml-2 font-mono text-green-800">
                              {backupResult.details.fileName}
                            </span>
                          </div>
                          <div>
                            <span className="font-medium text-gray-600">Tamanho:</span>
                            <span className="ml-2 text-green-800">
                              {backupResult.details.fileSize}
                            </span>
                          </div>
                          <div>
                            <span className="font-medium text-gray-600">Duração:</span>
                            <span className="ml-2 text-green-800">
                              {backupResult.details.duration}
                            </span>
                          </div>
                          <div>
                            <span className="font-medium text-gray-600">Criado por:</span>
                            <span className="ml-2 text-green-800">
                              {backupResult.details.admin}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Mostrar erro se houver */}
                    {!backupResult.success && backupResult.error && (
                      <div className="mt-3 bg-white p-3 rounded border">
                        <div className="text-sm">
                          <span className="font-medium text-gray-600">Erro:</span>
                          <span className="ml-2 text-red-800 font-mono">
                            {backupResult.error}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Botão para mostrar output completo */}
                    {(backupResult.output || backupResult.errorOutput) && (
                      <button
                        onClick={() => setShowOutput(!showOutput)}
                        className="mt-3 text-sm text-gray-600 hover:text-gray-800 underline"
                      >
                        {showOutput ? 'Ocultar' : 'Mostrar'} log detalhado
                      </button>
                    )}

                    {/* Output detalhado */}
                    {showOutput && (backupResult.output || backupResult.errorOutput) && (
                      <div className="mt-3 bg-gray-900 text-green-400 p-3 rounded font-mono text-xs overflow-x-auto">
                        <div className="whitespace-pre-wrap">
                          {backupResult.output || backupResult.errorOutput}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Instruções para Produção */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-6">
        <div className="flex items-start">
          <CheckCircleIcon className="h-6 w-6 text-green-600 mr-3 mt-0.5" />
          <div>
            <h3 className="text-lg font-semibold text-green-800">
              � Pronto para Produção
            </h3>
            <div className="mt-3 text-sm text-green-700">
              <p className="mb-2">Sistema otimizado para ambiente de produção:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>Configuração via Interface:</strong> Credenciais B2 pelo painel admin</li>
                  <li><strong>Histórico Completo:</strong> Registro de todos os backups executados</li>
                  <li><strong>Monitoramento:</strong> Status de conexão em tempo real</li>
                  <li><strong>Logs Detalhados:</strong> Rastreamento de erros e sucessos</li>
                </ul>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>Validação Prévia:</strong> Teste de credenciais antes do backup</li>
                  <li><strong>Timeout Robusto:</strong> 10 minutos para grandes bancos</li>
                  <li><strong>Cross-Platform:</strong> Suporte Windows/Linux/Mac</li>
                  <li><strong>Recuperação:</strong> Links diretos para download B2</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Checklist de Produção */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <div className="flex items-start">
          <ExclamationTriangleIcon className="h-6 w-6 text-yellow-600 mr-3 mt-0.5" />
          <div>
            <h3 className="text-lg font-semibold text-yellow-800">
              📋 Checklist de Deploy
            </h3>
            <div className="mt-3 text-sm text-yellow-700">
              <p className="mb-3">Antes de colocar em produção, verifique:</p>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input type="checkbox" className="w-4 h-4 text-yellow-600 rounded mr-2" />
                  <span>PostgreSQL instalado no servidor (com <code className="bg-yellow-100 px-1 rounded">pg_dump</code>)</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="w-4 h-4 text-yellow-600 rounded mr-2" />
                  <span>Backblaze B2 CLI instalado (<code className="bg-yellow-100 px-1 rounded">pip3 install b2</code>)</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="w-4 h-4 text-yellow-600 rounded mr-2" />
                  <span>Credenciais B2 configuradas nesta interface</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="w-4 h-4 text-yellow-600 rounded mr-2" />
                  <span>Variável <code className="bg-yellow-100 px-1 rounded">PGPASSWORD</code> definida no servidor</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="w-4 h-4 text-yellow-600 rounded mr-2" />
                  <span>Permissões de execução nos scripts (<code className="bg-yellow-100 px-1 rounded">chmod +x scripts/backup/*</code>)</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="w-4 h-4 text-yellow-600 rounded mr-2" />
                  <span>Teste de backup realizado com sucesso</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Guia de Troubleshooting */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start">
          <InformationCircleIcon className="h-6 w-6 text-blue-600 mr-3 mt-0.5" />
          <div>
            <h3 className="text-lg font-semibold text-blue-800">
              🔧 Troubleshooting - Conexão B2
            </h3>
            <div className="mt-3 text-sm text-blue-700">
              <p className="mb-3">Se você está recebendo erro de conexão, verifique:</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-blue-800 mb-2">❌ Erros Comuns:</h4>
                  <ul className="space-y-1 text-xs">
                    <li><strong>401 Unauthorized:</strong> Key ID ou Application Key incorretos</li>
                    <li><strong>403 Forbidden:</strong> Chave sem permissões no bucket</li>
                    <li><strong>404 Not Found:</strong> Bucket não existe</li>
                    <li><strong>Network Error:</strong> Problema de conectividade</li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-medium text-blue-800 mb-2">✅ Como Resolver:</h4>
                  <ul className="space-y-1 text-xs">
                    <li>Verifique se copiou as credenciais corretamente</li>
                    <li>Confirme que o bucket existe no seu painel B2</li>
                    <li>Teste sua conexão com a internet</li>
                    <li>Verifique se a chave tem permissões de listFiles</li>
                  </ul>
                </div>
              </div>

              <div className="mt-4 p-3 bg-blue-100 rounded-lg">
                <div className="text-xs">
                  <strong>💡 Dica:</strong> Acesse o 
                  <a href="https://secure.backblaze.com/app_keys.htm" target="_blank" rel="noopener" 
                     className="ml-1 text-blue-600 hover:underline">
                    painel do Backblaze B2
                  </a> 
                  para verificar suas chaves de API e permissões.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Links Úteis */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-800 mb-3">
          🔗 Links Úteis
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h4 className="font-medium text-blue-700">Backblaze B2</h4>
            <ul className="mt-1 space-y-1">
              <li>
                <a href="https://secure.backblaze.com/b2_buckets.htm" target="_blank" rel="noopener" 
                   className="text-blue-600 hover:underline">
                  🗂️ Gerenciar Buckets
                </a>
              </li>
              <li>
                <a href="https://www.backblaze.com/b2/docs/quick_command_line.html" target="_blank" rel="noopener"
                   className="text-blue-600 hover:underline">
                  📖 Documentação B2 CLI
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-blue-700">PostgreSQL</h4>
            <ul className="mt-1 space-y-1">
              <li>
                <a href="https://www.postgresql.org/docs/current/app-pgdump.html" target="_blank" rel="noopener"
                   className="text-blue-600 hover:underline">
                  📖 Documentação pg_dump
                </a>
              </li>
              <li>
                <a href="https://www.postgresql.org/download/" target="_blank" rel="noopener"
                   className="text-blue-600 hover:underline">
                  ⬇️ Download PostgreSQL
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
