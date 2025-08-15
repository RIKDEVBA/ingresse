import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// Rota GET para buscar as configurações de pixels
export async function GET(req: NextRequest) {
  try {
    // Buscar as configurações do site ou criar se não existirem
    let settings = await prisma.siteSettings.findFirst();
    
    if (!settings) {
      settings = await prisma.siteSettings.create({
        data: {
          maintenanceMode: false,
          maintenanceTitle: "A tripulação está preparando o navio...",
          maintenanceText: "As vendas para a jornada mais psicodélica do ano começarão em breve. Fique atento!"
        }
      });
    }

    // Retornar as configurações relacionadas a pixels
    return NextResponse.json({
      metaPixelId: settings.metaPixelId || '',
      googleAdsId: settings.googleAdsId || '',
      customHeadScripts: settings.customHeadScripts || '',
      customBodyScripts: settings.customBodyScripts || ''
    });
  } catch (error) {
    console.error('Erro ao buscar configurações de pixels:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar configurações de pixels' },
      { status: 500 }
    );
  }
}

// Rota PUT para atualizar as configurações de pixels
export async function PUT(req: NextRequest) {
  try {
    // Obter os dados enviados na requisição
    const { metaPixelId, googleAdsId, customHeadScripts, customBodyScripts } = await req.json();

    // Buscar as configurações existentes
    let settings = await prisma.siteSettings.findFirst();
    
    if (!settings) {
      // Criar as configurações se não existirem
      settings = await prisma.siteSettings.create({
        data: {
          maintenanceMode: false,
          maintenanceTitle: "A tripulação está preparando o navio...",
          maintenanceText: "As vendas para a jornada mais psicodélica do ano começarão em breve. Fique atento!",
          metaPixelId,
          googleAdsId,
          customHeadScripts,
          customBodyScripts
        }
      });
    } else {
      // Atualizar as configurações existentes
      settings = await prisma.siteSettings.update({
        where: { id: settings.id },
        data: {
          metaPixelId,
          googleAdsId,
          customHeadScripts,
          customBodyScripts
        }
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Configurações de pixels atualizadas com sucesso'
    });
  } catch (error) {
    console.error('Erro ao atualizar configurações de pixels:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar configurações de pixels' },
      { status: 500 }
    );
  }
}
