import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { PrismaClient } from '@prisma/client';

// Criar uma instância independente do PrismaClient para este endpoint
const prisma = new PrismaClient();

// Tempo de expiração da reserva em minutos
const RESERVATION_EXPIRY_MINUTES = 15;

// Interface para os resultados das reservas
interface ReservationResult {
  ticketTypeId: string;
  lotId?: string;
  ticketName?: string;
  lotName?: string;
  success: boolean;
  requestedQuantity: number;
  availableQuantity: number;
  message: string;
}

// Interface para dados de verificação de ticket
interface TicketCheck {
  ticket: { ticketTypeId: string, quantity: number };
  ticketType: any; // usando any para simplificar, mas idealmente deveria ser o tipo correto do Prisma
}

export async function POST(request: NextRequest) {
  try {
    const { tickets } = await request.json();
    
    if (!tickets || !Array.isArray(tickets) || tickets.length === 0) {
      return NextResponse.json(
        { error: 'Dados de ingressos inválidos' },
        { status: 400 }
      );
    }

    // Criar uma transação para garantir que todas as reservas sejam feitas juntas
    const reservationId = crypto.randomUUID();
    const expiryDate = new Date();
    expiryDate.setMinutes(expiryDate.getMinutes() + RESERVATION_EXPIRY_MINUTES);
    
    try {
      // Verificar a disponibilidade dos ingressos antes da transação
      const ticketsToCheck = [];
      
      for (const ticket of tickets) {
        const { ticketTypeId, quantity } = ticket;
        
        // Buscar o tipo de ingresso antes da transação para verificar disponibilidade
        const ticketType = await prisma.ticketType.findUnique({
          where: { id: ticketTypeId },
          include: { lot: true }
        });
        
        if (!ticketType) {
          throw new Error(`Ingresso não encontrado: ${ticketTypeId}`);
        }
        
        if (ticketType.quantityAvailable < quantity) {
          throw new Error(`Quantidade insuficiente para ${ticketType.name} (${ticketType.lot.name}): solicitado ${quantity}, disponível ${ticketType.quantityAvailable}`);
        }
        
        ticketsToCheck.push({
          ticket,
          ticketType
        });
      }
      
      // Executar as operações dentro de uma transação para garantir consistência
      const reservationResults = await prisma.$transaction(async (tx) => {
        const results = [];
        
        for (const { ticket, ticketType } of ticketsToCheck) {
          const { ticketTypeId, quantity } = ticket;
          
          // Atualizar o estoque
          const updatedTicket = await tx.ticketType.update({
            where: { id: ticketTypeId },
            data: {
              quantityAvailable: {
                decrement: quantity
              }
            }
          });
          
          // Criar a reserva usando "as any" para evitar problemas de tipagem
          await (tx as any).ticketReservation.create({
            data: {
              id: crypto.randomUUID(),
              reservationId,
              ticketTypeId,
              quantity,
              expiresAt: expiryDate
            }
          });
          
          // Adicionar resultado
          results.push({
            ticketTypeId,
            lotId: ticketType.lotId,
            ticketName: ticketType.name,
            lotName: ticketType.lot.name,
            success: true,
            requestedQuantity: quantity,
            availableQuantity: updatedTicket.quantityAvailable,
            message: 'Reserva realizada com sucesso'
          });
        }
        
        return results;
      });
      
      return NextResponse.json({
        success: true,
        reservationId,
        expiresAt: expiryDate,
        expiresInMinutes: RESERVATION_EXPIRY_MINUTES,
        results: reservationResults
      });
      
    } catch (error) {
      console.error('Erro na reserva de ingressos:', error);
      
      let errorMessage = 'Não foi possível reservar os ingressos solicitados. Verifique se ainda há disponibilidade.';
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      return NextResponse.json(
        { 
          success: false, 
          error: errorMessage
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Erro geral:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// Função para liberar uma reserva
async function releaseReservation(reservationId: string) {
  try {
    console.log(`Liberando reserva ${reservationId}...`);
    
    // Buscar as reservas existentes usando "as any" para evitar problemas de tipagem
    const reservations = await (prisma as any).ticketReservation.findMany({
      where: { reservationId }
    });
    
    if (reservations.length === 0) {
      console.log(`Nenhuma reserva encontrada para o ID ${reservationId}`);
      return true; // Nada para liberar
    }
    
    console.log(`Encontradas ${reservations.length} reservas para liberar`);
    
    // Usar transação para garantir consistência
    await prisma.$transaction(async (tx) => {
      for (const reservation of reservations) {
        // Devolver a quantidade ao estoque
        console.log(`Devolvendo ${reservation.quantity} ingressos do tipo ${reservation.ticketTypeId} ao estoque`);
        
        await tx.ticketType.update({
          where: { id: reservation.ticketTypeId },
          data: {
            quantityAvailable: {
              increment: reservation.quantity
            }
          }
        });
        
        // Remover a reserva usando "as any" para evitar problemas de tipagem
        console.log(`Removendo a reserva ${reservation.id}`);
        await (tx as any).ticketReservation.delete({
          where: { id: reservation.id }
        });
      }
    });
    
    console.log(`Reserva ${reservationId} liberada com sucesso`);
    return true;
  } catch (error) {
    console.error('Erro ao liberar reserva:', error);
    return false;
  }
}

// Função para cancelar uma reserva por timeout
export async function DELETE(request: NextRequest) {
  const reservationId = request.nextUrl.searchParams.get('reservationId');
  
  if (!reservationId) {
    return NextResponse.json(
      { error: 'ID de reserva não fornecido' },
      { status: 400 }
    );
  }
  
  const success = await releaseReservation(reservationId);
  
  if (success) {
    return NextResponse.json({
      success: true,
      message: 'Reserva liberada com sucesso'
    });
  } else {
    return NextResponse.json(
      { error: 'Erro ao liberar reserva' },
      { status: 500 }
    );
  }
}
