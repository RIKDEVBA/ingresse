import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function PUT(request: Request) {
  try {
    const { maintenanceMode, countdownTarget, maintenanceTitle, maintenanceText, accessPin } = await request.json();

    // Encontrar o primeiro registro de configuração ou criar um novo se não existir
    let settings = await prisma.siteSettings.findFirst();
    
    if (!settings) {
      // Criar um novo registro se não existir
      settings = await prisma.siteSettings.create({
        data: {
          maintenanceMode: false,
          maintenanceTitle: "A tripulação está preparando o navio...",
          maintenanceText: "As vendas para a jornada mais psicodélica do ano começarão em breve. Fique atento!"
        }
      });
    }

    // Atualizar as configurações
    await prisma.siteSettings.update({
      where: { id: settings.id },
      data: {
        maintenanceMode,
        countdownTarget: countdownTarget ? new Date(countdownTarget) : null,
        maintenanceTitle,
        maintenanceText,
        accessPin,
      },
    });

    return NextResponse.json({ message: 'Configurações salvas com sucesso!' });
  } catch (error) {
    console.error('Erro ao salvar configurações:', error);
    return NextResponse.json({ error: 'Erro ao salvar configurações.' }, { status: 500 });
  }
}

export async function GET() {
  try {
    // Encontrar o primeiro registro de configuração ou criar um novo se não existir
    let settings = await prisma.siteSettings.findFirst();
    
    if (!settings) {
      // Criar um novo registro se não existir
      settings = await prisma.siteSettings.create({
        data: {
          maintenanceMode: false,
          maintenanceTitle: "A tripulação está preparando o navio...",
          maintenanceText: "As vendas para a jornada mais psicodélica do ano começarão em breve. Fique atento!"
        }
      });
    }

    // Não retornar o PIN de acesso por segurança
    const { accessPin, ...safeSettings } = settings;

    return NextResponse.json(safeSettings);
  } catch (error) {
    console.error('Erro ao buscar configurações:', error);
    return NextResponse.json({ error: 'Erro ao buscar configurações.' }, { status: 500 });
  }
}
