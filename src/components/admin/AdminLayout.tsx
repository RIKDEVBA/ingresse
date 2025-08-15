'use client';

import { ReactNode, useState } from 'react';
import { Menu, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { 
  Bars3Icon, 
  XMarkIcon, 
  ChevronDownIcon,
  HomeIcon,
  TicketIcon,
  ShoppingCartIcon,
  CogIcon,
  UserGroupIcon,
  MegaphoneIcon
} from '@heroicons/react/24/outline';
import { signOut, useSession } from 'next-auth/react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

// Interface para os items de navegação
interface SubMenuItem {
  name: string;
  href: string;
}

interface MenuItem {
  name: string;
  href: string;
  icon: React.ElementType;
  submenu?: SubMenuItem[];
}

// Links do menu administrativo
const navigation = [
  { name: 'Dashboard', href: '/admin', icon: HomeIcon },
  { name: 'Lotes', href: '/admin/lotes', icon: TicketIcon },
  { name: 'Divulgadores', href: '/admin/divulgadores', icon: MegaphoneIcon },
  { name: 'Pré-venda', href: '/admin/presale', icon: UserGroupIcon },
  { name: 'Pedidos', href: '/admin/orders', icon: ShoppingCartIcon },
  { 
    name: 'Configurações', 
    href: '/admin/settings', 
    icon: CogIcon,
    submenu: [
      { name: 'Taxas de Pagamento', href: '/admin/configuracoes/taxas' },
      { name: 'Manutenção', href: '/admin/configuracoes/manutencao' },
      { name: 'Mercado Pago', href: '/admin/configuracoes/mercadopago' },
      { name: 'Pixels de Rastreamento', href: '/admin/configuracoes/pixels' },
      { name: 'Backup & Restauração', href: '/admin/backups' },
      // Adicione outras opções de configuração aqui
    ]
  },
];

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  // Verificar autenticação
  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="mb-4 text-gray-600">Verificando autenticação...</p>
          <button 
            onClick={() => router.push('/admin/login')}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Ir para Login
          </button>
        </div>
      </div>
    );
  }

  // Handler para logout
  const handleLogout = async () => {
    await signOut({ redirect: true, callbackUrl: '/admin/login' });
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between">
            <div className="flex items-center">
              {/* Mobile menu button */}
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 lg:hidden"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                <span className="sr-only">Abrir menu</span>
                {sidebarOpen ? (
                  <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                ) : (
                  <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                )}
              </button>
              
              {/* Desktop navigation */}
              <nav className="hidden lg:flex lg:space-x-8 lg:ml-10">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  const isCurrent = pathname === item.href || 
                                   (item.submenu && item.submenu.some(subItem => pathname === subItem.href));
                  
                  // Se o item tem submenu, renderize um dropdown
                  if (item.submenu) {
                    return (
                      <Menu as="div" className="relative" key={item.name}>
                        <Menu.Button
                          className={classNames(
                            isCurrent
                              ? 'border-blue-500 text-blue-600'
                              : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700',
                            'inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium'
                          )}
                        >
                          <Icon className="h-4 w-4 mr-2" />
                          {item.name}
                          <ChevronDownIcon className="ml-1 h-4 w-4" />
                        </Menu.Button>
                        <Transition
                          as={Fragment}
                          enter="transition ease-out duration-100"
                          enterFrom="transform opacity-0 scale-95"
                          enterTo="transform opacity-100 scale-100"
                          leave="transition ease-in duration-75"
                          leaveFrom="transform opacity-100 scale-100"
                          leaveTo="transform opacity-0 scale-95"
                        >
                          <Menu.Items className="absolute left-0 z-10 mt-2 w-48 origin-top-left rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                            {item.submenu.map((subItem) => {
                              const isSubCurrent = pathname === subItem.href;
                              return (
                                <Menu.Item key={subItem.name}>
                                  {({ active }) => (
                                    <Link
                                      href={subItem.href}
                                      className={classNames(
                                        active || isSubCurrent ? 'bg-gray-100' : '',
                                        isSubCurrent ? 'text-blue-600' : 'text-gray-700',
                                        'block px-4 py-2 text-sm'
                                      )}
                                    >
                                      {subItem.name}
                                    </Link>
                                  )}
                                </Menu.Item>
                              );
                            })}
                          </Menu.Items>
                        </Transition>
                      </Menu>
                    );
                  }
                  
                  // Item normal sem submenu
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={classNames(
                        isCurrent
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700',
                        'inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium'
                      )}
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* User menu */}
            <div className="flex items-center">
              <Menu as="div" className="relative ml-3">
                <div>
                  <Menu.Button className="flex items-center rounded-full bg-white text-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 px-3 py-2">
                    <span className="sr-only">Abrir menu do usuário</span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-200 text-gray-500 mr-2">
                      {/* Ícone de usuário genérico */}
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 7.5a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 19.25a7.25 7.25 0 1115 0v.25a.75.75 0 01-.75.75h-13.5a.75.75 0 01-.75-.75v-.25z" />
                      </svg>
                    </span>
                    <ChevronDownIcon className="ml-2 h-4 w-4 text-gray-400" />
                  </Menu.Button>
                </div>
                <Transition
                  as={Fragment}
                  enter="transition ease-out duration-100"
                  enterFrom="transform opacity-0 scale-95"
                  enterTo="transform opacity-100 scale-100"
                  leave="transition ease-in duration-75"
                  leaveFrom="transform opacity-100 scale-100"
                  leaveTo="transform opacity-0 scale-95"
                >
                  <Menu.Items className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                    <Menu.Item>
                      {({ active }) => (
                        <a
                          href="#"
                          className={classNames(
                            active ? 'bg-gray-100' : '',
                            'block px-4 py-2 text-sm text-gray-700'
                          )}
                        >
                          Perfil
                        </a>
                      )}
                    </Menu.Item>
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          onClick={handleLogout}
                          className={classNames(
                            active ? 'bg-gray-100' : '',
                            'block w-full text-left px-4 py-2 text-sm text-gray-700'
                          )}
                        >
                          Sair
                        </button>
                      )}
                    </Menu.Item>
                  </Menu.Items>
                </Transition>
              </Menu>
            </div>
          </div>

          {/* Mobile navigation */}
          {sidebarOpen && (
            <div className="lg:hidden">
              <div className="space-y-1 pb-3 pt-2">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  const isCurrent = pathname === item.href || 
                                   (item.submenu && item.submenu.some(subItem => pathname === subItem.href));
                  
                  // Se tem submenu, renderize o item e seus subitens
                  if (item.submenu) {
                    return (
                      <div key={item.name}>
                        <div
                          className={classNames(
                            isCurrent
                              ? 'bg-blue-50 border-blue-500 text-blue-700'
                              : 'border-transparent text-gray-600 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-800',
                            'flex pl-3 pr-4 py-2 border-l-4 text-base font-medium items-center'
                          )}
                        >
                          <Icon className="h-5 w-5 mr-3" />
                          {item.name}
                        </div>
                        {/* Submenu */}
                        <div className="pl-12">
                          {item.submenu.map((subItem) => {
                            const isSubCurrent = pathname === subItem.href;
                            return (
                              <Link
                                key={subItem.name}
                                href={subItem.href}
                                className={classNames(
                                  isSubCurrent
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800',
                                  'flex py-2 text-sm font-medium'
                                )}
                                onClick={() => setSidebarOpen(false)}
                              >
                                {subItem.name}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }
                  
                  // Item normal sem submenu
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={classNames(
                        isCurrent
                          ? 'bg-blue-50 border-blue-500 text-blue-700'
                          : 'border-transparent text-gray-600 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-800',
                        'flex pl-3 pr-4 py-2 border-l-4 text-base font-medium items-center'
                      )}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <Icon className="h-5 w-5 mr-3" />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Page content */}
      <main className="mx-auto max-w-7xl py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
