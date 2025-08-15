import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { addDays, subDays, format } from 'date-fns';

const prisma = new PrismaClient();

/**
 * Endpoint para fornecer estatísticas completas para o dashboard
 * GET /api/admin/dashboard/stats
 */
export async function GET(request: NextRequest) {
  try {
    // Obter período dos parâmetros da consulta (padrão: 7 dias)
    const url = new URL(request.url);
    const periodParam = url.searchParams.get('period') || '7days';
    
    // Determinar a data de início com base no período
    let startDate = new Date();
    switch (periodParam) {
      case '7days':
        startDate = subDays(new Date(), 7);
        break;
      case '30days':
        startDate = subDays(new Date(), 30);
        break;
      case '90days':
        startDate = subDays(new Date(), 90);
        break;
      default:
        startDate = subDays(new Date(), 7);
    }

    // 1. KPIs Principais
    const orders = await prisma.order.findMany();
    
    const approvedOrders = orders.filter(order => 
      order.paymentStatus === 'approved'
    );
    
    const pendingOrders = orders.filter(order => 
      order.paymentStatus === 'pending' || order.paymentStatus === 'pending_payment'
    );
    
    const totalSales = approvedOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const pendingSales = pendingOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalOrders = orders.length;
    
    const ticketAverage = approvedOrders.length > 0 
      ? totalSales / approvedOrders.length 
      : 0;

    // 2. Vendas ao Longo do Tempo
    const endDate = new Date();
    const salesOverTime = await getSalesOverTime(startDate, endDate);

    // 3. Top Ingressos
    const topTickets = await getTopTickets();

    // 4. Top Divulgadores
    const topPromoters = await getTopPromoters();

    // 5. Pedidos Recentes
    const recentOrders = await prisma.order.findMany({
      where: { paymentStatus: 'approved' },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        items: {
          include: {
            ticketType: true
          }
        },
        promoter: true
      }
    });

    // Formatar os pedidos recentes para o frontend
    const formattedRecentOrders = recentOrders.map(order => ({
      id: order.id,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      totalAmount: order.totalAmount,
      createdAt: order.createdAt,
      items: order.items.map(item => ({
        quantity: item.quantity,
        price: item.price,
        ticketName: item.ticketType.name
      })),
      promoterName: order.promoter?.fullName || null
    }));

    // Retornar todos os dados combinados
    return NextResponse.json({
      kpis: {
        totalRevenue: totalSales,
        pendingRevenue: pendingSales,
        totalOrders,
        approvedOrders: approvedOrders.length,
        pendingOrders: pendingOrders.length,
        ticketAverage
      },
      salesOverTime,
      topTickets,
      topPromoters,
      recentOrders: formattedRecentOrders
    });
  } catch (error) {
    console.error('Erro ao obter estatísticas do dashboard:', error);
    return NextResponse.json(
      { error: 'Erro ao obter estatísticas do dashboard' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * Função auxiliar para obter dados de vendas ao longo do tempo
 */
async function getSalesOverTime(startDate: Date, endDate: Date) {
  try {
    // Criar um array de datas para o período solicitado
    const dateRange: string[] = [];
    let currentDate = startDate;
    
    while (currentDate <= endDate) {
      dateRange.push(format(currentDate, 'yyyy-MM-dd'));
      currentDate = addDays(currentDate, 1);
    }

    // Buscar todos os pedidos aprovados no período
    const orders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate
        },
        paymentStatus: 'approved'
      }
    });

    // Agrupar pedidos por dia
    const salesByDay: Record<string, number> = {};
    orders.forEach(order => {
      const dateKey = format(order.createdAt, 'yyyy-MM-dd');
      if (!salesByDay[dateKey]) {
        salesByDay[dateKey] = 0;
      }
      salesByDay[dateKey] += order.totalAmount;
    });

    // Mapear os resultados para o formato esperado pelo frontend
    // Preenchendo dias sem vendas com zeros
    const formattedSales = dateRange.map(date => {
      return {
        date,
        revenue: salesByDay[date] || 0
      };
    });

    return formattedSales;
  } catch (error) {
    console.error('Erro ao obter vendas ao longo do tempo:', error);
    return [];
  }
}

/**
 * Função auxiliar para obter os ingressos mais vendidos
 */
async function getTopTickets() {
  try {
    // Buscar todos os itens de pedidos
    const orderItems = await prisma.orderItem.findMany({
      include: {
        ticketType: true,
        order: true
      }
    });

    // Filtrar apenas itens de pedidos aprovados
    const approvedItems = orderItems.filter(item => 
      item.order.paymentStatus === 'approved'
    );

    // Agrupar por tipo de ingresso
    const ticketSales: Record<string, {id: string, name: string, sold: number}> = {};
    approvedItems.forEach(item => {
      const ticketId = item.ticketTypeId;
      const ticketName = item.ticketType.name;
      
      if (!ticketSales[ticketId]) {
        ticketSales[ticketId] = {
          id: ticketId,
          name: ticketName,
          sold: 0
        };
      }
      
      ticketSales[ticketId].sold += item.quantity;
    });

    // Converter para array e ordenar
    const ticketArray = Object.values(ticketSales);
    ticketArray.sort((a, b) => b.sold - a.sold);
    
    // Retornar os 5 mais vendidos
    return ticketArray.slice(0, 5);
  } catch (error) {
    console.error('Erro ao obter top ingressos:', error);
    return [];
  }
}

/**
 * Função auxiliar para obter os divulgadores de maior desempenho
 */
async function getTopPromoters() {
  try {
    // Buscar todos os pedidos com divulgador
    const orders = await prisma.order.findMany({
      where: {
        promoterId: { not: null },
        paymentStatus: 'approved'
      },
      include: {
        promoter: true
      }
    });

    // Agrupar por divulgador
    const promoterSales: Record<string, {id: string, name: string, revenue: number}> = {};
    orders.forEach(order => {
      if (!order.promoterId || !order.promoter) return;
      
      const promoterId = order.promoterId;
      const promoterName = order.promoter.fullName;
      
      if (!promoterSales[promoterId]) {
        promoterSales[promoterId] = {
          id: promoterId,
          name: promoterName,
          revenue: 0
        };
      }
      
      promoterSales[promoterId].revenue += order.totalAmount;
    });

    // Converter para array e ordenar
    const promoterArray = Object.values(promoterSales);
    promoterArray.sort((a, b) => b.revenue - a.revenue);
    
    // Retornar os 5 melhores divulgadores
    return promoterArray.slice(0, 5);
  } catch (error) {
    console.error('Erro ao obter top divulgadores:', error);
    return [];
  }
}
