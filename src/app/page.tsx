import Link from "next/link";
import Image from "next/image";
import HeroSlider from "@/components/HeroSlider";

export default function Home() {
  return (
    <>
      {/* Hero Section com Slider - altura ajustada para proporcionar melhor visualização */}
      <section className="relative min-h-[65vh] md:min-h-[70vh] flex items-center justify-center overflow-hidden mb-8">
        {/* Conteúdo do Hero com Slider */}
        <div className="w-full h-full absolute inset-0">
          <HeroSlider />
        </div>
      </section>
      
      {/* Benefits Section - com espaçamento vertical otimizado */}
      <section className="pt-4 md:pt-8 pb-16 relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <h2 className="font-teko text-3xl md:text-4xl lg:text-5xl font-bold tracking-wider text-center mb-4 text-[#ffdb88]">VANTAGENS DA COMPRA ANTECIPADA</h2>
          <p className="text-gray-200 text-center max-w-2xl mx-auto mb-10 text-base">
            Compre seus ingressos com facilidade e segurança para a melhor experiência musical ancestral da Bahia
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
            <div className="bg-[#1A1A1A]/80 backdrop-blur-md rounded-2xl border border-[#ffdb88]/10 p-5 md:p-6 lg:px-8 lg:py-8 shadow-2xl hover:-translate-y-1 transition-all duration-300">
              <div className="flex flex-col items-center mb-4">
                <div className="flex items-center justify-center w-14 h-14 rounded-full bg-[#ffdb88]/20 text-[#ffdb88] mb-3">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-7 h-7">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="font-teko text-2xl md:text-3xl font-semibold tracking-wide text-white">Compra Simplificada</h3>
              </div>
              <p className="text-gray-300 lg:text-base leading-relaxed text-center">
                Processo intuitivo e rápido. Escolha, pague e confirme - tudo em menos de 2 minutos, sem complicações.
              </p>
            </div>
            
            <div className="bg-[#1A1A1A]/80 backdrop-blur-md rounded-2xl border border-[#ffdb88]/10 p-5 md:p-6 lg:px-8 lg:py-8 shadow-2xl hover:-translate-y-1 transition-all duration-300">
              <div className="flex flex-col items-center mb-4">
                <div className="flex items-center justify-center w-14 h-14 rounded-full bg-[#ffdb88]/20 text-[#ffdb88] mb-3">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-7 h-7">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h3 className="font-teko text-2xl md:text-3xl font-semibold tracking-wide text-white">Pagamento Flexível</h3>
              </div>
              <p className="text-gray-300 lg:text-base leading-relaxed text-center">
                Pague como preferir: cartão de crédito em até 10x, débito, Pix ou boleto. Transações 100% seguras.
              </p>
            </div>
            
            <div className="bg-[#1A1A1A]/80 backdrop-blur-md rounded-2xl border border-[#ffdb88]/10 p-5 md:p-6 lg:px-8 lg:py-8 shadow-2xl hover:-translate-y-1 transition-all duration-300">
              <div className="flex flex-col items-center mb-4">
                <div className="flex items-center justify-center w-14 h-14 rounded-full bg-[#ffdb88]/20 text-[#ffdb88] mb-3">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-7 h-7">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="font-teko text-2xl md:text-3xl font-semibold tracking-wide text-white">Acesso Imediato</h3>
              </div>
              <p className="text-gray-300 lg:text-base leading-relaxed text-center">
                Receba seu ingresso digital por e-mail após a confirmação. Apresente o QR code na entrada, sem filas.
              </p>
            </div>
          </div>

          {/* Botão Comprar Ingressos Agora movido para baixo dos cards */}
          <Link href="/tickets" className="flex justify-center mt-10">
            <button className="bg-[#ffdb88] text-[#050807] font-bold px-8 py-3 rounded-md shadow-lg hover:-translate-y-0.5 hover:shadow-2xl transition-all duration-300 whitespace-nowrap text-lg">
              COMPRAR INGRESSOS AGORA
            </button>
          </Link>
        </div>
      </section>

      {/* Newsletter Section - com espaçamento adequado em relação a seção anterior */}
      <section className="pt-2 pb-16 md:pb-20 relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto bg-[#1A1A1A]/80 backdrop-blur-xl rounded-2xl border border-[#ffdb88]/10 p-6 md:p-8 shadow-2xl">
            <div className="text-center mb-6">
              <h2 className="font-teko text-2xl md:text-3xl font-bold tracking-wider text-[#ffdb88] mb-2">FIQUE POR DENTRO</h2>
              <p className="text-gray-300 text-sm md:text-base">Receba novidades sobre eventos e promoções exclusivas</p>
            </div>
            
            <form className="flex flex-col md:flex-row gap-3 max-w-xl mx-auto">
              <input
                type="email"
                placeholder="Seu melhor e-mail"
                className="flex-grow bg-[#050807]/70 border border-[#ffdb88]/30 text-white rounded-md px-4 py-2 focus:border-[#ffdb88] focus:outline-none focus:ring-1 focus:ring-[#ffdb88]"
                required
              />
              <button
                type="submit"
                className="bg-[#ffdb88] text-[#050807] font-bold px-6 py-2 rounded-md shadow-lg hover:-translate-y-0.5 hover:shadow-2xl transition-all duration-300 whitespace-nowrap"
              >
                INSCREVER
              </button>
            </form>
            
            <div className="mt-4 text-center">
              <p className="text-xs text-gray-400">Prometemos não enviar spam. Você pode cancelar a qualquer momento.</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Botão de ajuda removido para simplificar a interface */}
    </>
  );
}
