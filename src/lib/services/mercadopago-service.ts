'use client';

// Interface para as configurações do Mercado Pago
export interface MercadoPagoConfig {
  publicKey: string;
  accessToken: string;
  isTest: boolean;
}

// Classe para gerenciar as configurações do Mercado Pago
class MercadoPagoService {
  // Chaves para armazenamento local
  private readonly PUBLIC_KEY_KEY = 'mp_public_key';
  private readonly ACCESS_TOKEN_KEY = 'mp_access_token';
  private readonly TEST_MODE_KEY = 'mp_test_mode';
  
  // Obter as configurações do Mercado Pago do localStorage ou API
  async getConfig(): Promise<MercadoPagoConfig | null> {
    try {
      // Em uma aplicação real, você buscaria isso de uma API
      // Por enquanto, usamos localStorage como demonstração
      if (typeof window !== 'undefined') {
        const publicKey = localStorage.getItem(this.PUBLIC_KEY_KEY) || '';
        const accessToken = localStorage.getItem(this.ACCESS_TOKEN_KEY) || '';
        const isTestStr = localStorage.getItem(this.TEST_MODE_KEY);
        const isTest = isTestStr === null ? true : isTestStr === 'true';
        
        if (!publicKey || !accessToken) {
          return null;
        }
        
        return {
          publicKey,
          accessToken,
          isTest
        };
      }
      
      return null;
    } catch (error) {
      console.error('Erro ao buscar configurações do Mercado Pago:', error);
      return null;
    }
  }
  
  // Salvar as configurações do Mercado Pago
  async saveConfig(config: MercadoPagoConfig): Promise<boolean> {
    try {
      // Em uma aplicação real, você enviaria isso para uma API
      // Por enquanto, usamos localStorage como demonstração
      if (typeof window !== 'undefined') {
        localStorage.setItem(this.PUBLIC_KEY_KEY, config.publicKey);
        localStorage.setItem(this.ACCESS_TOKEN_KEY, config.accessToken);
        localStorage.setItem(this.TEST_MODE_KEY, String(config.isTest));
        
        // Atualizar as variáveis de ambiente em tempo real
        // (isso é apenas para demonstração, em um ambiente real seria feito no servidor)
        if (typeof window !== 'undefined') {
          // @ts-ignore - Simulando atualização de variáveis de ambiente
          window.process = window.process || {};
          // @ts-ignore
          window.process.env = window.process.env || {};
          // @ts-ignore
          window.process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY = config.publicKey;
        }
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Erro ao salvar configurações do Mercado Pago:', error);
      return false;
    }
  }
  
  // Verificar se o Mercado Pago está configurado
  async isConfigured(): Promise<boolean> {
    const config = await this.getConfig();
    return !!config && !!config.publicKey && !!config.accessToken;
  }
  
  // Apagar as configurações do Mercado Pago
  async clearConfig(): Promise<boolean> {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(this.PUBLIC_KEY_KEY);
        localStorage.removeItem(this.ACCESS_TOKEN_KEY);
        localStorage.removeItem(this.TEST_MODE_KEY);
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Erro ao apagar configurações do Mercado Pago:', error);
      return false;
    }
  }
}

// Exportar uma instância singleton do serviço
export const mercadoPagoService = new MercadoPagoService();

// Hook para usar as configurações do Mercado Pago
export function useMercadoPagoConfig() {
  return {
    getConfig: mercadoPagoService.getConfig.bind(mercadoPagoService),
    saveConfig: mercadoPagoService.saveConfig.bind(mercadoPagoService),
    isConfigured: mercadoPagoService.isConfigured.bind(mercadoPagoService),
    clearConfig: mercadoPagoService.clearConfig.bind(mercadoPagoService),
  };
}
