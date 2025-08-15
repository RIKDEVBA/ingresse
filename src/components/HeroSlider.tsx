'use client';

import { useState, useEffect, useRef, TouchEvent } from 'react';
import Link from 'next/link';

// Dados do slider com as extensões corretas das imagens
// Importante: certifique-se de que as imagens existam no caminho /public/images/slides/
const sliderData = [
  {
    id: 1,
    image: '/images/slides/1.webp',
    title: 'PIRATA FESTIVAL',
    subtitle: '2026',
    description: 'INGRESSOS PARA A CONEXÃO ANCESTRAL'
  },
  {
    id: 2,
    image: '/images/slides/2.jpg',
    title: '24H DE MÚSICA',
    subtitle: '& CULTURA',
    description: 'UMA EXPERIÊNCIA IMERSIVA DE CULTURA E MÚSICA'
  },
  {
    id: 3,
    image: '/images/slides/3.png',
    title: 'INGRESSOS',
    subtitle: 'LIMITADOS',
    description: 'GARANTA JÁ O SEU LUGAR NESSA EXPERIÊNCIA ÚNICA'
  }
];

export default function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  
  // Auto avançar slides - pausa quando o mouse está sobre o slider
  useEffect(() => {
    if (isHovered) return; // Não avança automaticamente se o mouse estiver sobre o slider
    
    const timer = setTimeout(() => {
      setCurrentSlide((prevSlide) => 
        prevSlide === sliderData.length - 1 ? 0 : prevSlide + 1
      );
    }, 5000); // Troca de slide a cada 5 segundos
    
    return () => clearTimeout(timer);
  }, [currentSlide, isHovered]);
  
  // Suporte a gestos de deslize no dispositivo móvel
  const handleTouchStart = (e: TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };
  
  const handleTouchMove = (e: TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };
  
  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;
    
    if (isLeftSwipe) {
      nextSlide();
    } else if (isRightSwipe) {
      prevSlide();
    }
    
    // Reset valores
    setTouchStart(null);
    setTouchEnd(null);
  };
  
  // Função para navegar para um slide específico
  const goToSlide = (slideIndex: number) => {
    setCurrentSlide(slideIndex);
  };
  
  // Navegar para o slide anterior
  const prevSlide = () => {
    setCurrentSlide((prevSlide) => 
      prevSlide === 0 ? sliderData.length - 1 : prevSlide - 1
    );
  };
  
  // Navegar para o próximo slide
  const nextSlide = () => {
    setCurrentSlide((prevSlide) => 
      prevSlide === sliderData.length - 1 ? 0 : prevSlide + 1
    );
  };
  
  // Pré-carregar as imagens para melhor desempenho
  useEffect(() => {
    sliderData.forEach(slide => {
      const img = new window.Image();
      img.src = slide.image;
    });
  }, []);

  return (
    <div 
      ref={sliderRef}
      className="relative w-full h-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Slides */}
      <div className="relative h-full overflow-hidden bg-[#050807]">
        {sliderData.map((slide, index) => (
          <div 
            key={slide.id}
            className={`
              absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out
              ${index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'}
            `}
          >
            {/* Imagem do slide com fallback e uma sutil camada escura */}
            <div className="absolute inset-0 w-full h-full bg-[#050807] overflow-hidden aspect-video">
              <img 
                src={slide.image} 
                alt={`${slide.title} ${slide.subtitle}`}
                className="absolute w-full h-full object-cover object-center brightness-[0.95]"
                onError={(e) => {
                  e.currentTarget.onerror = null; // Prevenir loops infinitos
                  e.currentTarget.src = '/images/logo-simbolo.png'; // Imagem de fallback
                }}
              />
            </div>
            
            {/* Overlay com gradiente ligeiramente mais escuro para melhorar legibilidade dos textos */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/75 to-black/60 z-10"></div>
            
            {/* Conteúdo do slide - centralização verdadeira com Flexbox */}
            <div className="absolute inset-0 z-20 flex items-center justify-center">
              <div className="flex flex-col items-center justify-center max-w-4xl px-6 py-8 text-center">
                <img 
                  src="/images/logo-simbolo.png" 
                  alt="Logo Festival" 
                  className="w-28 h-auto sm:w-36 md:w-48 lg:w-52 mb-4 md:mb-6 mx-auto animate-zoomIn drop-shadow-lg"
                />
                <h1 className="font-teko text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-wider mb-1 md:mb-2 text-[#ffdb88] animate-fadeInLeft drop-shadow-xl shadow-black">
                  {slide.title} <span className="text-white">{slide.subtitle}</span>
                </h1>
                <h2 className="font-teko text-lg sm:text-xl md:text-2xl lg:text-3xl font-semibold tracking-wide mb-4 text-white animate-fadeInRight animation-delay-300 drop-shadow-xl shadow-black max-w-xl mx-auto">
                  {slide.description}
                </h2>
                
                {/* Botão de compra integrado no slider */}
                <Link 
                  href="/tickets"
                  className="inline-flex items-center justify-center gap-2 bg-[#ffdb88] text-[#050807] font-bold text-base md:text-lg px-8 md:px-10 py-3 md:py-4 rounded-md shadow-xl hover:-translate-y-1 hover:shadow-2xl hover:bg-white transition-all duration-300 mt-6 md:mt-8 animate-fadeIn animation-delay-600 animate-pulse"
                >
                  COMPRAR INGRESSOS
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Indicadores de slide - posicionados na parte inferior */}
      <div className="absolute bottom-8 md:bottom-10 left-0 right-0 z-30 flex justify-center space-x-3">
        {sliderData.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`h-2 rounded-full transition-all duration-300 shadow-md ${
              index === currentSlide 
                ? 'bg-[#ffdb88] w-8 md:w-10' 
                : 'bg-white/60 w-2 hover:bg-white hover:w-4'
            }`}
            aria-label={`Ir para slide ${index + 1}`}
          />
        ))}
      </div>
      
      {/* Botões de navegação com efeito de hover aprimorado */}
      <button 
        onClick={prevSlide}
        className="hidden sm:flex absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-30 p-2 md:p-3 rounded-full bg-black/30 text-white hover:bg-black/50 hover:text-[#ffdb88] transition-all items-center justify-center border border-white/20 hover:border-[#ffdb88]/40"
        aria-label="Slide anterior"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-6 h-6 lg:w-8 lg:h-8">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      
      <button 
        onClick={nextSlide}
        className="hidden sm:flex absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-30 p-2 md:p-3 rounded-full bg-black/30 text-white hover:bg-black/50 hover:text-[#ffdb88] transition-all items-center justify-center border border-white/20 hover:border-[#ffdb88]/40"
        aria-label="Próximo slide"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-6 h-6 lg:w-8 lg:h-8">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
      
      {/* Controles de navegação para dispositivos móveis (swipe visual) */}
      <div className="absolute bottom-20 left-4 right-4 z-20 sm:hidden">
        <div className="flex justify-between items-center opacity-70">
          <div className="bg-white/20 px-2 py-1 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </div>
          <div className="bg-white/20 px-2 py-1 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
