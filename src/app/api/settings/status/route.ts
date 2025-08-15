import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: Request) {
  try {
    // Verificar se o usuário tem um bypass cookie
    const url = new URL(request.url);
    const cookies = request.headers.get('cookie') || '';
    const hasMaintenanceBypass = 
      cookies.includes('maintenance-bypass=true') || 
      cookies.includes('maintenance-bypass-js=true');
    
    console.log('Status API - Request cookies:', cookies);
    console.log('Status API - Has bypass:', hasMaintenanceBypass);
    
    // Buscar configurações do site usando SQL bruto
    const siteSettings = await prisma.$queryRaw`SELECT * FROM site_settings LIMIT 1`;
    
    // Verificar se existem configurações
    if (!siteSettings || !Array.isArray(siteSettings) || siteSettings.length === 0) {
      // Se não existirem configurações, criar uma configuração padrão
      await prisma.$executeRaw`
        INSERT INTO site_settings (
          id, 
          "maintenanceMode", 
          "maintenanceTitle", 
          "maintenanceText"
        ) 
        VALUES (
          gen_random_uuid()::text, 
          false, 
          'A tripulação está preparando o navio...', 
          'As vendas para a jornada mais psicodélica do ano começarão em breve. Fique atento!'
        )
      `;
      
      // Retornar status padrão (site não está em manutenção)
      const response = NextResponse.json({
        maintenanceMode: false,
      });
      
      // Remover cookie de manutenção se existir
      response.cookies.set({
        name: 'maintenance-mode-active',
        value: '',
        maxAge: 0,
        path: '/',
      });
      
      return response;
    }
    
    const settings = siteSettings[0];
    
    // Preparar resposta com informações limitadas para o cliente
    const response = NextResponse.json({
      // Se o usuário tem bypass, reportamos que não está em manutenção
      maintenanceMode: hasMaintenanceBypass ? false : settings.maintenanceMode,
      hasCountdown: !!settings.countdownTarget,
      bypassActive: hasMaintenanceBypass,
    });
    
    // Definir cookie para informar o middleware sobre o modo de manutenção
    // Apenas se não houver bypass ativo
    if (settings.maintenanceMode && !hasMaintenanceBypass) {
      response.cookies.set({
        name: 'maintenance-mode-active',
        value: 'true',
        maxAge: 60 * 60 * 24, // 24 horas
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
      });
      
      console.log('Status API - Setting maintenance-mode-active cookie');
    } else {
      // Remover cookie se o site não estiver em manutenção ou se tiver bypass
      response.cookies.set({
        name: 'maintenance-mode-active',
        value: '',
        maxAge: 0,
        path: '/',
      });
      
      console.log('Status API - Removing maintenance-mode-active cookie');
    }
    
    return response;
  } catch (error) {
    console.error('Erro ao buscar status do site:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
