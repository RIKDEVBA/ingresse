'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { FaCheckCircle, FaTimesCircle, FaClock } from 'react-icons/fa';
import Link from 'next/link';

interface StatusInfo { 
    icon: React.ElementType; 
    colorClass: string; 
    title: string; 
    message: string; 
}

export default function FeedbackPage() {
    const [isClient, setIsClient] = useState(false);
    
    // Verificar se estamos no cliente
    useEffect(() => {
        setIsClient(true);
    }, []);
    
    // Se não estamos no cliente, mostrar um carregando
    if (!isClient) {
        return (
            <div className="h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }
    
    const searchParams = useSearchParams();
    const status = searchParams?.get('status');
    const payment_id = searchParams?.get('payment_id');
    const [statusInfo, setStatusInfo] = useState<StatusInfo | null>(null);

    useEffect(() => {
        if (searchParams) {
            switch (status) {
                case 'approved':
                    setStatusInfo({
                        icon: FaCheckCircle, 
                        colorClass: 'text-green-500', 
                        title: 'Pagamento Aprovado!',
                        message: 'Seu voucher será enviado para o seu e-mail em breve. Obrigado pela sua compra!',
                    });
                    break;
                case 'failure':
                    setStatusInfo({
                        icon: FaTimesCircle, 
                        colorClass: 'text-red-500', 
                        title: 'Pagamento Recusado',
                        message: 'Houve um problema com seu pagamento. Nenhum valor foi cobrado. Por favor, tente novamente.',
                    });
                    break;
                case 'pending':
                    setStatusInfo({
                        icon: FaClock, 
                        colorClass: 'text-yellow-500', 
                        title: 'Pagamento Pendente',
                        message: 'Estamos aguardando a confirmação do pagamento. Você será notificado por e-mail.',
                    });
                    break;
                default:
                    setStatusInfo({
                        icon: FaTimesCircle, 
                        colorClass: 'text-gray-500', 
                        title: 'Status Desconhecido',
                        message: 'Não recebemos a confirmação do seu pagamento. Verifique seu e-mail ou entre em contato.',
                    });
            }
        }
    }, [searchParams, status]);

    if (!statusInfo) {
        return (
            <div className="h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    const Icon = statusInfo.icon;

    return (
        <div className="flex-1 h-[calc(100vh-300px)] flex items-center justify-center">
            <div className="text-center p-8 bg-black/70 text-white rounded-lg backdrop-blur-md">
                <div className="flex flex-col items-center space-y-4">
                    <Icon className={`w-20 h-20 ${statusInfo.colorClass}`} />
                    <h1 className="text-2xl font-bold">{statusInfo.title}</h1>
                    <p>{statusInfo.message}</p>
                    {payment_id && <p className="text-sm text-gray-400">ID da Transação: {payment_id}</p>}
                    <Link href="/" className="mt-6">
                        <button className="bg-blue-600 hover:bg-blue-700 transition-colors px-6 py-2 rounded-md font-medium">
                            Voltar para a Página Inicial
                        </button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
