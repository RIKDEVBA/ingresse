'use client';

import { useState, useEffect } from 'react';

export default function TestRedirectPage() {
  const [mercadoPagoTestUrl, setMercadoPagoTestUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Função para gerar uma preferência de teste do Mercado Pago
    const createTestPreference = async () => {
      try {
        // Obter a URL real do Mercado Pago a partir da API
        const response = await fetch('/api/checkout/create-preference-simple', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: [
              {
                id: 'test-ticket-123',
                title: 'Ingresso de Teste',
                quantity: 1,
                unit_price: 1.00, // valor mínimo para teste
                ticketTypeName: 'Ingresso de Teste'
              }
            ],
            customer: {
              nomeCompleto: 'Usuário de Teste',
              email: 'teste@exemplo.com',
              cpf: '12345678900'
            }
          }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Falha ao criar preferência de teste');
        }
        
        console.log('URL de redirecionamento gerada:', data.redirectUrl);
        setMercadoPagoTestUrl(data.redirectUrl);
      } catch (err: any) {
        console.error('Erro ao criar preferência de teste:', err);
        alert(`Erro ao gerar URL de teste: ${err.message}`);
      } finally {
        setIsLoading(false);
      }
    };

    createTestPreference();
  }, []);

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif', textAlign: 'center', color: 'white', backgroundColor: '#121212', minHeight: '100vh' }}>
      <h1>Página de Teste de Redirecionamento</h1>
      <p>Esta página testa o redirecionamento para o Mercado Pago de forma isolada.</p>
      
      {isLoading ? (
        <div style={{ marginTop: '40px' }}>
          <p>Gerando URL de teste...</p>
          <div style={{ 
            width: '30px', 
            height: '30px', 
            border: '3px solid #ffdb88', 
            borderTopColor: 'transparent', 
            borderRadius: '50%', 
            animation: 'spin 1s linear infinite',
            margin: '20px auto' 
          }}></div>
          <style jsx>{`
            @keyframes spin {
              to { transform: rotate(360deg) }
            }
          `}</style>
        </div>
      ) : mercadoPagoTestUrl ? (
        <>
          <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#333', borderRadius: '5px', wordBreak: 'break-all' }}>
            <p style={{ fontWeight: 'bold' }}>URL gerada:</p>
            <p style={{ fontSize: '12px' }}>{mercadoPagoTestUrl}</p>
          </div>
          
          <p style={{ marginTop: '30px' }}>O link abaixo deve levar para o Mercado Pago:</p>
          
          <a 
            href={mercadoPagoTestUrl}
            style={{ 
              display: 'inline-block',
              padding: '20px',
              marginTop: '20px',
              fontSize: '22px',
              color: 'black',
              backgroundColor: '#ffdb88',
              textDecoration: 'none',
              borderRadius: '8px'
            }}
          >
            TESTAR REDIRECIONAMENTO DIRETO
          </a>
          
          <div style={{ marginTop: '40px', padding: '15px', backgroundColor: '#1a1a1a', borderRadius: '5px' }}>
            <h2 style={{ fontSize: '18px', marginBottom: '10px' }}>Instruções de Diagnóstico</h2>
            <ul style={{ textAlign: 'left', lineHeight: '1.6' }}>
              <li>Se o redirecionamento <strong>funcionar</strong> nesta página: O problema está na complexidade da página de checkout original.</li>
              <li>Se o redirecionamento <strong>falhar</strong>: O problema é com a URL do Mercado Pago ou como o navegador mobile está lidando com ela.</li>
              <li>Para depuração detalhada, use Remote Debugging para ver os logs do console do celular.</li>
            </ul>
          </div>
        </>
      ) : (
        <div style={{ marginTop: '40px', padding: '15px', backgroundColor: '#5c0000', borderRadius: '5px' }}>
          <p>Não foi possível gerar a URL de teste. Verifique o console para mais detalhes.</p>
        </div>
      )}
      
      <div style={{ marginTop: '40px' }}>
        <a 
          href="/checkout"
          style={{ 
            display: 'inline-block',
            padding: '10px 20px',
            color: 'white',
            backgroundColor: '#333',
            textDecoration: 'none',
            borderRadius: '4px'
          }}
        >
          Voltar para Checkout
        </a>
      </div>
    </div>
  );
}
