'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function ManualCheckoutPage({ params }: { params: { orderId: string } }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reservationId = searchParams.get('reservationId');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderDetails, setOrderDetails] = useState<any>(null);

  useEffect(() => {
    // Carregar detalhes do pedido
    async function loadOrderDetails() {
      try {
        const response = await fetch(`/api/orders/${params.orderId}`);
        if (response.ok) {
          const data = await response.json();
          setOrderDetails(data);
        } else {
          throw new Error('Não foi possível carregar os detalhes do pedido');
        }
      } catch (err) {
        setError('Erro ao carregar informações do pedido');
        console.error(err);
      }
    }

    if (params.orderId) {
      loadOrderDetails();
    }
  }, [params.orderId]);

  const handleReturnToTickets = async () => {
    setLoading(true);
    
    try {
      // Cancelar a reserva
      if (reservationId) {
        await fetch(`/api/checkout/reserve-tickets?reservationId=${reservationId}`, {
          method: 'DELETE'
        });
      }
      
      // Redirecionar para a página de ingressos
      router.push('/tickets');
    } catch (err) {
      console.error('Erro ao cancelar reserva:', err);
      // Redirecionar mesmo se houver erro
      router.push('/tickets');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto bg-gray-800 p-6 rounded-lg shadow-lg">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-red-500 mb-2">Atenção: Problema com o Mercado Pago</h1>
          <p className="text-gray-300">
            Estamos enfrentando problemas técnicos com nossa integração de pagamentos.
          </p>
        </div>

        {orderDetails && (
          <div className="mb-6 border border-gray-700 rounded-md p-4">
            <h2 className="text-xl font-semibold mb-2">Resumo do Pedido #{params.orderId}</h2>
            <p><strong>Cliente:</strong> {orderDetails.customerName}</p>
            <p><strong>Total:</strong> R$ {orderDetails.totalAmount?.toFixed(2)}</p>
            
            {orderDetails.items && orderDetails.items.length > 0 && (
              <div className="mt-2">
                <h3 className="font-medium">Itens:</h3>
                <ul className="list-disc list-inside ml-2">
                  {orderDetails.items.map((item: any, idx: number) => (
                    <li key={idx}>
                      {item.quantity}x {item.ticketType?.name} - R$ {(item.price * item.quantity).toFixed(2)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="bg-yellow-900 bg-opacity-30 border border-yellow-700 rounded-md p-4 mb-6">
          <h2 className="text-lg font-semibold text-yellow-400 mb-2">Opções disponíveis:</h2>
          <ol className="list-decimal list-inside space-y-2 text-gray-300">
            <li>Tente novamente mais tarde quando o serviço for restaurado</li>
            <li>Entre em contato conosco pelo WhatsApp para pagamento alternativo</li>
            <li>Cancele seu pedido e retorne à página de ingressos</li>
          </ol>
        </div>

        <div className="flex flex-col space-y-3">
          <a 
            href="https://api.whatsapp.com/send?phone=5571991953643&text=Olá,%20tentei%20comprar%20ingressos%20mas%20tive%20problemas%20com%20o%20pagamento.%20Meu%20número%20de%20pedido%20é%20*#{params.orderId}*"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-4 flex items-center justify-center rounded-md font-bold bg-green-600 text-white hover:bg-green-700 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Contatar via WhatsApp
          </a>
          
          <button 
            onClick={() => window.location.reload()}
            className="w-full py-3 px-4 bg-blue-600 text-white hover:bg-blue-700 transition-colors rounded-md font-bold"
          >
            Tentar novamente
          </button>
          
          <button
            onClick={handleReturnToTickets}
            disabled={loading}
            className={`w-full py-2 px-4 border border-gray-700 hover:bg-gray-700 transition-colors rounded-md ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {loading ? 'Processando...' : 'Cancelar e voltar para ingressos'}
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-900 bg-opacity-30 border border-red-700 rounded-md text-red-400">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
