// Página de configuração do modo manutenção
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function MaintenanceSettingsPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  // Estado para os campos do formulário
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [countdownDate, setCountdownDate] = useState('');
  const [countdownTime, setCountdownTime] = useState('');
  const [maintenanceTitle, setMaintenanceTitle] = useState('');
  const [maintenanceText, setMaintenanceText] = useState('');
  const [accessPin, setAccessPin] = useState('');

  // Buscar as configurações atuais
  useEffect(() => {
    async function fetchSettings() {
      try {
        const response = await fetch('/api/admin/settings/maintenance');
        if (!response.ok) throw new Error('Falha ao carregar configurações');
        
        const data = await response.json();
        
        // Preencher o formulário com os dados do servidor
        setMaintenanceMode(data.maintenanceMode || false);
        
        if (data.countdownTarget) {
          const date = new Date(data.countdownTarget);
          setCountdownDate(date.toISOString().split('T')[0]);
          setCountdownTime(date.toISOString().split('T')[1].substring(0, 5));
        }
        
        setMaintenanceTitle(data.maintenanceTitle || '');
        setMaintenanceText(data.maintenanceText || '');
        // Não preenchemos o PIN por segurança
      } catch (error) {
        console.error('Erro:', error);
        setMessage({
          type: 'error',
          text: 'Não foi possível carregar as configurações. Tente novamente.'
        });
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchSettings();
  }, []);

  // Função para salvar as configurações
  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setMessage({ type: '', text: '' });
    
    try {
      // Combinar data e hora para criar o timestamp do countdown
      let countdownTarget = null;
      if (countdownDate && countdownTime) {
        countdownTarget = new Date(`${countdownDate}T${countdownTime}:00`).toISOString();
      }
      
      const response = await fetch('/api/admin/settings/maintenance', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          maintenanceMode,
          countdownTarget,
          maintenanceTitle,
          maintenanceText,
          accessPin,
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error || 'Erro ao salvar');
      
      setMessage({
        type: 'success',
        text: 'Configurações salvas com sucesso!'
      });
      
      // Limpar o PIN do formulário por segurança
      setAccessPin('');
      
    } catch (error) {
      console.error('Erro:', error);
      setMessage({
        type: 'error',
        text: 'Erro ao salvar as configurações. Tente novamente.'
      });
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Configurações de Manutenção</h1>
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Configurações de Manutenção</h1>
      
      {message.text && (
        <div className={`p-4 mb-6 rounded-md ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {message.text}
        </div>
      )}
      
      <form onSubmit={handleSave} className="space-y-6 max-w-2xl">
          {/* Interruptor para ativar/desativar o modo manutenção */}
          <div className="flex items-center justify-between p-4 bg-surface rounded-md">
            <div>
              <h3 className="font-semibold">Modo Manutenção</h3>
              <p className="text-sm text-text-secondary">
                Quando ativado, o site exibirá uma página de manutenção para todos os visitantes.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer"
                checked={maintenanceMode}
                onChange={(e) => setMaintenanceMode(e.target.checked)} 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>
          
          {/* Data e hora do countdown */}
          <div className="bg-surface p-4 rounded-md">
            <h3 className="font-semibold mb-2">Contagem Regressiva</h3>
            <p className="text-sm text-text-secondary mb-4">
              Defina quando o site voltará ao ar. A página de manutenção exibirá um contador.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Data</label>
                <input
                  type="date"
                  className="form-input w-full"
                  value={countdownDate}
                  onChange={(e) => setCountdownDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Hora</label>
                <input
                  type="time"
                  className="form-input w-full"
                  value={countdownTime}
                  onChange={(e) => setCountdownTime(e.target.value)}
                />
              </div>
            </div>
          </div>
          
          {/* Título da página */}
          <div className="bg-surface p-4 rounded-md">
            <label className="block font-semibold mb-2">Título da Página</label>
            <input
              type="text"
              className="form-input w-full"
              placeholder="Ex: A tripulação está preparando o navio..."
              value={maintenanceTitle}
              onChange={(e) => setMaintenanceTitle(e.target.value)}
              maxLength={100}
            />
          </div>
          
          {/* Texto de apoio */}
          <div className="bg-surface p-4 rounded-md">
            <label className="block font-semibold mb-2">Texto de Apoio</label>
            <textarea
              className="form-input w-full min-h-[100px]"
              placeholder="Ex: As vendas para a jornada mais psicodélica do ano começarão em breve. Fique atento!"
              value={maintenanceText}
              onChange={(e) => setMaintenanceText(e.target.value)}
              maxLength={500}
            />
          </div>
          
          {/* PIN de acesso */}
          <div className="bg-surface p-4 rounded-md">
            <label className="block font-semibold mb-2">PIN de Acesso da Equipe</label>
            <p className="text-sm text-text-secondary mb-4">
              Este código permitirá que membros da equipe acessem o site normalmente mesmo em modo de manutenção.
            </p>
            <input
              type="password"
              className="form-input w-full"
              placeholder="Defina um PIN secreto (ex: RAIZES2026)"
              value={accessPin}
              onChange={(e) => setAccessPin(e.target.value)}
              maxLength={20}
            />
          </div>
          
          {/* Botão de salvar */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="btn-primary py-2 px-6 flex items-center"
            >
              {isSaving ? (
                <>
                  <span className="animate-spin h-4 w-4 mr-2 border-t-2 border-b-2 border-background rounded-full"></span>
                  Salvando...
                </>
              ) : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      </div>
  );
}
