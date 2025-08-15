import { NextRequest, NextResponse } from 'next/server';
import { cleanupExpiredReservations } from '@/lib/reservation-cleanup';

export async function GET(request: NextRequest) {
  // Verificar chave de API para segurança (opcional)
  const apiKey = request.headers.get('x-api-key');
  const configuredApiKey = process.env.CRON_API_KEY;
  
  if (configuredApiKey && apiKey !== configuredApiKey) {
    return NextResponse.json(
      { error: 'Acesso não autorizado' },
      { status: 401 }
    );
  }
  
  try {
    const result = await cleanupExpiredReservations();
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Erro ao executar limpeza de reservas:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
