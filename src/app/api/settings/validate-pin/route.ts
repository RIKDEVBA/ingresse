import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { pin } = await request.json();
    
    if (!pin) {
      return NextResponse.json(
        { error: 'PIN é obrigatório' },
        { status: 400 }
      );
    }

    // Buscar configurações do site
    const siteSettings = await prisma.$queryRaw`SELECT * FROM site_settings LIMIT 1`;
    
    if (!siteSettings || !Array.isArray(siteSettings) || siteSettings.length === 0) {
      return NextResponse.json(
        { error: 'Configurações do site não encontradas' },
        { status: 404 }
      );
    }

    const settings = siteSettings[0];

    // Verificar se o modo de manutenção está ativo
    if (!settings.maintenanceMode) {
      return NextResponse.json(
        { error: 'O site não está em modo de manutenção' },
        { status: 400 }
      );
    }

    // Verificar se o PIN está definido
    if (!settings.accessPin) {
      return NextResponse.json(
        { error: 'PIN de acesso não configurado' },
        { status: 400 }
      );
    }

    // Comparar o PIN fornecido com o PIN armazenado
    if (pin !== settings.accessPin) {
      return NextResponse.json(
        { error: 'PIN inválido' },
        { status: 401 }
      );
    }

    // Se o PIN for válido, criar uma resposta com um cookie
    const response = NextResponse.json(
      { success: true, message: 'PIN validado com sucesso' },
      { status: 200 }
    );

    // Definir um cookie que expira em 24 horas (em segundos)
    // Use uma idade máxima mais longa para evitar expiração prematura
    const oneDay = 60 * 60 * 24; // 24 horas em segundos
    
    response.cookies.set({
      name: 'maintenance-bypass',
      value: 'true',
      httpOnly: true,
      maxAge: oneDay,
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' // Alterado de 'strict' para 'lax' para melhor compatibilidade com redirecionamentos
    });
    
    // Registrar no console que o cookie foi definido
    console.log('Cookie de bypass definido para o PIN validado');

    return response;
  } catch (error) {
    console.error('Erro ao validar PIN:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
