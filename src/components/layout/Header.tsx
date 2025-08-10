'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

export default function Header() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Início', href: '/' },
    { name: 'Ingressos', href: '/ingressos', highlight: true },
    { name: 'Sobre', href: '/sobre' },
    { name: 'Contato', href: '/contato' },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <header className="bg-background/80 backdrop-blur-md sticky top-0 z-50 border-b border-primary/10 shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex justify-center items-center py-4 md:py-5">
          {/* Logo pequeno para o header (opcional) */}
          <Link href="/" className="absolute left-4 md:left-6 lg:left-8">
            <img 
              src="/images/logo-simbolo.png" 
              alt="Logo Pirata Festival" 
              className="w-8 h-auto hidden md:block" 
            />
          </Link>
          
          {/* Navegação Unificada (Desktop e Mobile) */}
          <nav className="flex items-center justify-center w-full">
            <ul className="flex flex-wrap items-center justify-center gap-3 md:gap-8 lg:gap-10">
              {navItems.map((item) => (
                <li key={item.name} className="text-center">
                  <Link
                    href={item.href}
                    className={`
                      ${isActive(item.href) 
                        ? 'text-primary font-semibold' 
                        : 'text-text-primary hover:text-primary'
                      } 
                      ${item.highlight 
                        ? 'btn-primary shadow-lg hover:shadow-xl' 
                        : 'transition-colors hover:scale-105'
                      }
                      font-medium text-sm md:text-base whitespace-nowrap px-2 py-1 md:py-2
                      transition-all duration-200
                    `}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}
