import Link from "next/link";
import Image from "next/image";

export default function ContatoPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="pt-12 md:pt-16 pb-6 md:pb-8 relative z-10">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="font-teko text-4xl md:text-5xl lg:text-6xl font-bold tracking-wider text-[#ffdb88] mb-4 animate-fadeIn">
              FALE COM A TRIPULAÇÃO
            </h1>
            <p className="text-gray-200 text-base md:text-lg mb-8 animate-fadeIn animation-delay-300">
              Escolha o melhor canal para enviar sua mensagem. Estamos prontos para responder, marujo!
            </p>
          </div>
        </div>
      </section>

      {/* Canais de Contato Section */}
      <section className="py-8 md:py-12 relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Card 1: WhatsApp */}
            <div className="bg-[#1A1A1A]/80 backdrop-blur-md rounded-2xl border border-[#ffdb88]/10 p-6 md:p-8 shadow-2xl hover:-translate-y-1 transition-all duration-300 animate-fadeIn animation-delay-300">
              <div className="flex flex-col items-center mb-6">
                <div className="flex items-center justify-center w-20 h-20 rounded-full bg-[#ffdb88]/20 text-[#ffdb88] mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-12 h-12">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </div>
                <h3 className="font-teko text-2xl md:text-3xl font-semibold tracking-wide text-white text-center">
                  Dúvidas sobre o Evento?
                </h3>
              </div>
              <p className="text-gray-300 leading-relaxed text-center mb-8">
                Para perguntas sobre ingressos, horários, localização ou qualquer outra dúvida rápida, nosso canal mais ágil é o WhatsApp. Clique abaixo para iniciar uma conversa.
              </p>
              <div className="flex justify-center">
                <a 
                  href="https://wa.me/5573998445773?text=Olá!%20Tenho%20uma%20dúvida%20sobre%20o%20evento%20Pirata%20Festival"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#25D366] text-white font-bold px-6 py-3 rounded-md shadow-lg hover:-translate-y-0.5 hover:shadow-2xl transition-all duration-300 whitespace-nowrap flex items-center justify-center"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-5 h-5 mr-2">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  CHAMAR NO WHATSAPP
                </a>
              </div>
            </div>
            
            {/* Card 2: Email */}
            <div className="bg-[#1A1A1A]/80 backdrop-blur-md rounded-2xl border border-[#ffdb88]/10 p-6 md:p-8 shadow-2xl hover:-translate-y-1 transition-all duration-300 animate-fadeIn animation-delay-600">
              <div className="flex flex-col items-center mb-6">
                <div className="flex items-center justify-center w-20 h-20 rounded-full bg-[#ffdb88]/20 text-[#ffdb88] mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-12 h-12">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="font-teko text-2xl md:text-3xl font-semibold tracking-wide text-white text-center">
                  Parcerias e Imprensa
                </h3>
              </div>
              <p className="text-gray-300 leading-relaxed text-center mb-8">
                Para propostas comerciais, patrocínios, credenciamento de imprensa ou outros assuntos formais, por favor, nos envie um e-mail detalhado.
              </p>
              <div className="flex justify-center">
                <a 
                  href="mailto:piratafestivalof@gmail.com?subject=Contato%20Comercial%20-%20Pirata%20Festival"
                  className="bg-[#ffdb88] text-[#050807] font-bold px-6 py-3 rounded-md shadow-lg hover:-translate-y-0.5 hover:shadow-2xl transition-all duration-300 whitespace-nowrap flex items-center justify-center"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5 mr-2">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  ENVIAR UM E-MAIL
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mapa da Localização Section */}
      <section className="py-8 md:py-12 pb-16 md:pb-20 relative z-10">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-8 animate-fadeIn">
            <h2 className="font-teko text-3xl md:text-4xl font-bold tracking-wider text-[#ffdb88] mb-4">
              NOSSO PONTO DE ENCONTRO
            </h2>
          </div>
          
          <div className="max-w-5xl mx-auto rounded-2xl overflow-hidden shadow-2xl border border-[#ffdb88]/10 animate-fadeIn animation-delay-300">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15490.48557059374!2d-39.04880567133789!3d-14.796530499999992!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x739a941e9a365e7%3A0x5de3398cb3ebbc0d!2sIlh%C3%A9us%2C%20BA!5e0!3m2!1spt-BR!2sbr!4v1692035359181!5m2!1spt-BR!2sbr" 
              width="100%" 
              height="450" 
              style={{ border: 0 }} 
              allowFullScreen={true} 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              className="grayscale contrast-125 brightness-75"
            ></iframe>
          </div>
        </div>
      </section>
    </>
  );
}
