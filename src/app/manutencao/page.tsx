import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import MaintenancePage from '@/components/maintenance/MaintenancePage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function MaintenancePage_Route() {
  try {
    // Verificar se o modo de manutenção está ativo usando raw query
    const siteSettings = await prisma.$queryRaw`SELECT * FROM site_settings LIMIT 1`;
    
    if (!siteSettings || !Array.isArray(siteSettings) || siteSettings.length === 0 || !siteSettings[0].maintenanceMode) {
      // Se não estiver em manutenção, redirecionar para a página inicial
      redirect('/');
    }
    
    const settings = siteSettings[0];
    
    // Passar os dados de configuração para o componente de manutenção
    return (
      <MaintenancePage
        title={settings.maintenanceTitle}
        message={settings.maintenanceText}
        targetDate={settings.countdownTarget ? new Date(settings.countdownTarget).toISOString() : undefined}
        hasPin={!!settings.accessPin}
      />
    );
  } catch (error) {
    console.error("Erro ao carregar página de manutenção:", error);
    // Em caso de erro, redirecionar para a página inicial
    redirect('/');
  }
}
