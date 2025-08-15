'use client';

import { useState, useEffect } from 'react';

interface CountdownProps {
  targetDate: string | Date;
}

export default function Countdown({ targetDate }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });
  
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    // Converte para objeto Date se for string
    const target = typeof targetDate === 'string' 
      ? new Date(targetDate) 
      : targetDate;
    
    const calculateTimeLeft = () => {
      const now = new Date();
      const difference = target.getTime() - now.getTime();
      
      if (difference <= 0) {
        setIsExpired(true);
        return {
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0
        };
      }
      
      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60)
      };
    };

    // Calcular imediatamente e depois a cada segundo
    setTimeLeft(calculateTimeLeft());
    
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();
      setTimeLeft(newTimeLeft);
      
      // Verificar se o contador chegou a zero
      if (newTimeLeft.days === 0 && 
          newTimeLeft.hours === 0 && 
          newTimeLeft.minutes === 0 && 
          newTimeLeft.seconds === 0) {
        setIsExpired(true);
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  // Função para adicionar zero à esquerda
  const padWithZero = (num: number): string => {
    return num.toString().padStart(2, '0');
  };

  if (isExpired) {
    return (
      <div className="text-center animate-pulse">
        <p className="text-primary font-medium">O site está prestes a voltar!</p>
        <p className="text-sm text-text-secondary">Atualize a página em alguns instantes.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="grid grid-cols-4 gap-2 md:gap-4 text-center max-w-md mx-auto">
        <div className="flex flex-col items-center">
          <div className="bg-surface/80 backdrop-blur-sm rounded-lg p-3 md:p-4 w-16 md:w-20 h-16 md:h-20 flex items-center justify-center">
            <span className="font-teko text-3xl md:text-4xl font-bold text-primary">
              {padWithZero(timeLeft.days)}
            </span>
          </div>
          <span className="text-xs mt-1 text-text-secondary">DIAS</span>
        </div>
        
        <div className="flex flex-col items-center">
          <div className="bg-surface/80 backdrop-blur-sm rounded-lg p-3 md:p-4 w-16 md:w-20 h-16 md:h-20 flex items-center justify-center">
            <span className="font-teko text-3xl md:text-4xl font-bold text-primary">
              {padWithZero(timeLeft.hours)}
            </span>
          </div>
          <span className="text-xs mt-1 text-text-secondary">HORAS</span>
        </div>
        
        <div className="flex flex-col items-center">
          <div className="bg-surface/80 backdrop-blur-sm rounded-lg p-3 md:p-4 w-16 md:w-20 h-16 md:h-20 flex items-center justify-center">
            <span className="font-teko text-3xl md:text-4xl font-bold text-primary">
              {padWithZero(timeLeft.minutes)}
            </span>
          </div>
          <span className="text-xs mt-1 text-text-secondary">MINUTOS</span>
        </div>
        
        <div className="flex flex-col items-center">
          <div className="bg-surface/80 backdrop-blur-sm rounded-lg p-3 md:p-4 w-16 md:w-20 h-16 md:h-20 flex items-center justify-center">
            <span className="font-teko text-3xl md:text-4xl font-bold text-primary">
              {padWithZero(timeLeft.seconds)}
            </span>
          </div>
          <span className="text-xs mt-1 text-text-secondary">SEGUNDOS</span>
        </div>
      </div>
    </div>
  );
}
