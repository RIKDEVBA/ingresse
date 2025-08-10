// Esta função cria uma URL de dados para imagem de espaço reservado com cor de fundo específica
export function createPlaceholderImageUrl(width: number, height: number, text: string, backgroundColor: string = '1A1A24', textColor: string = 'FFFFFF'): string {
  // Para produção, é melhor usar imagens reais em vez de data URLs
  // Esta é uma solução temporária que funciona localmente
  return `/images/placeholder-${backgroundColor}-${width}x${height}.png`;
}

// Cria uma URL de imagem de evento de espaço reservado
export function createEventPlaceholderImageUrl(eventName: string): string {
  // Simplificando para usar apenas backgrounds coloridos com nomes específicos
  return `/images/event-${eventName.toLowerCase().replace(/\s+/g, '-')}.png`;
}

// Cria uma URL de imagem para o hero banner
export function createHeroPlaceholderUrl(): string {
  return '/images/hero-background.jpg';
}
