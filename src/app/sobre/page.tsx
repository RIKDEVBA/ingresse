import Image from "next/image";

export default function SobrePage() {
  // Dados dos sócios
  const socios = [
    {
      nome: "GLAUBER ALAN (GR-87)",
      foto: "/images/socios/gr87.png",
      funcao: "Sócio Fundador | Gestão de Marca e Expansão Estratégica",
      descricao:
        "Como dono da marca, Glauber é o responsável pelas decisões executivas e financeiras, pela construção de parcerias estratégicas e por garantir que a visão do festival se expanda com força e propósito.",
    },
    {
      nome: "MEL ROSE",
      foto: "/images/socios/melrose.png",
      funcao: "Sócia e Diretora Administrativa | Gestão Jurídico-Financeira",
      descricao:
        "Mel gerencia toda a documentação, contratos e os trâmites legais do festival. Atua como conselheira estratégica e supervisiona as parcerias institucionais, garantindo a viabilidade e segurança de cada projeto.",
    },
    {
      nome: "JOABE SILVA (SPACE TRIP)",
      foto: "/images/socios/spacetrip.png",
      funcao: "Sócio e Diretor Criativo & Geral | Direção Artística",
      descricao:
        "A mente por trás do conceito e da identidade visual do evento. Joabe coordena a linha criativa, as apresentações e a cenografia, garantindo que a experiência do Pirata Festival seja única e impactante.",
    },
    {
      nome: "HENRIQUE SANTOS (COSMIC SPECIES)",
      foto: "/images/socios/cosmicspecies.png",
      funcao: "Sócio e Diretor de Tecnologia & Designer",
      descricao:
        "Responsável por toda a identidade visual, materiais gráficos e inovação tecnológica. Henrique desenvolve soluções com IA e programação, além de controlar os canais de comunicação e vendas do festival.",
    },
    {
      nome: "YURI (HAZE)",
      foto: "/images/socios/haze.png",
      funcao: "Sócio e Coordenador de Operações & Logística",
      descricao:
        "Yuri é a ponte entre o festival e a cidade. Responsável pelo contato com órgãos públicos, alvarás, fornecedores e toda a montagem da estrutura, garantindo que a operação em terra ocorra de forma segura e eficiente.",
    },
  ];

  return (
    <>
      {/* Seção 1: O Chamado (Hero Section) */}
      <section className="pt-8 pb-4 md:pt-10 md:pb-6 relative z-10 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex flex-col items-center animate-fadeIn">
              <div className="w-32 h-32 relative">
                <Image
                  src="/images/logo-simbolo.png"
                  alt="Pirata Festival"
                  fill
                  className="object-contain"
                  quality={90}
                />
              </div>
              <h1 className="font-teko text-4xl md:text-5xl lg:text-6xl font-bold tracking-wider text-[#ffdb88] -mt-2 animate-fadeIn">
                RAÍZES & RITMOS
              </h1>
            </div>
            <p className="text-gray-200 text-lg md:text-xl lg:text-2xl animate-fadeIn animation-delay-300 max-w-3xl mx-auto mt-2">
              Uma celebração de ancestralidade, cultura e o poder de transformação da música em Ilhéus, Bahia.
            </p>
          </div>
        </div>
      </section>

      {/* Seção 2: Nosso Conceito */}
      <section className="py-8 md:py-12 relative z-10 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-teko text-3xl md:text-4xl lg:text-5xl font-bold tracking-wider text-[#ffdb88] mb-6 text-center animate-fadeIn">
              A RECONEXÃO COM A TERRA, A COLETIVIDADE E O SOM
            </h2>

            <div className="bg-[#1A1A1A]/80 backdrop-blur-md rounded-2xl border border-[#ffdb88]/10 p-6 md:p-8 shadow-2xl animate-fadeIn animation-delay-300">
              <p className="text-gray-200 text-base md:text-lg leading-relaxed mb-6">
                O Pirata Festival retorna a Ilhéus para sua segunda edição com um propósito claro: celebrar a ancestralidade, a cultura e a música que transforma. Inspirados na história e na força dos povos originários, que habitaram esta terra sagrada, criamos uma narrativa que conecta o presente com o passado.
              </p>
              <p className="text-gray-200 text-base md:text-lg leading-relaxed">
                Pirata Festival "Raízes & Ritmos" é mais do que um festival; é um encontro, um chamado à reconexão. Mantendo nosso DNA underground e psicodélico, agora somamos a riqueza cultural da região para criar um ambiente único de celebração, respeito e imersão sensorial. Aqui, o ritual sonoro da música eletrônica encontra a força da natureza.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Seção 3: Nossa Tripulação */}
      <section className="py-10 md:py-12 pb-16 md:pb-24 relative z-10 overflow-hidden">
        <div className="container mx-auto px-4">
          <h2 className="font-teko text-3xl md:text-4xl lg:text-5xl font-bold tracking-wider text-[#ffdb88] mb-10 text-center animate-fadeIn">
            CONHEÇA NOSSA TRIPULAÇÃO
          </h2>

          {/* Wrapper da grade para garantir que os 2 últimos sócios fiquem centralizados */}
          <div className="max-w-7xl mx-auto">
            {/* Grid com primeira linha de 3 sócios */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {socios.slice(0, 3).map((socio, index) => (
                <div 
                  key={index}
                  className={`bg-[#1A1A1A]/80 backdrop-blur-md rounded-2xl border border-[#ffdb88]/10 p-4 md:p-5 shadow-2xl hover:-translate-y-1 transition-all duration-300 animate-fadeIn flex flex-col min-h-[340px]`}
                  style={{ animationDelay: `${(index + 1) * 150}ms` }}
                >
                  <div className="flex flex-col items-center mb-3">
                    <div className="w-32 h-32 md:w-36 md:h-36 rounded-full overflow-hidden mb-3 border-2 border-[#ffdb88]/30 shadow-lg relative">
                      <Image
                        src={socio.foto}
                        alt={socio.nome}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <h3 className="font-teko text-xl md:text-2xl font-semibold tracking-wide text-white text-center">
                      {socio.nome}
                    </h3>
                    <p className="text-[#ffdb88] text-xs md:text-sm font-medium text-center mt-1 mb-2">
                      {socio.funcao}
                    </p>
                  </div>
                  <p className="text-gray-300 text-sm md:text-base leading-relaxed text-center flex-grow">
                    {socio.descricao}
                  </p>
                </div>
              ))}
            </div>
            
            {/* Grid centralizada com os 2 últimos sócios */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:max-w-[66%] mx-auto">
              {socios.slice(3, 5).map((socio, index) => (
                <div 
                  key={index + 3}
                  className={`bg-[#1A1A1A]/80 backdrop-blur-md rounded-2xl border border-[#ffdb88]/10 p-4 md:p-5 shadow-2xl hover:-translate-y-1 transition-all duration-300 animate-fadeIn flex flex-col min-h-[340px]`}
                  style={{ animationDelay: `${(index + 4) * 150}ms` }}
                >
                  <div className="flex flex-col items-center mb-3">
                    <div className="w-32 h-32 md:w-36 md:h-36 rounded-full overflow-hidden mb-3 border-2 border-[#ffdb88]/30 shadow-lg relative">
                      <Image
                        src={socio.foto}
                        alt={socio.nome}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <h3 className="font-teko text-xl md:text-2xl font-semibold tracking-wide text-white text-center">
                      {socio.nome}
                    </h3>
                    <p className="text-[#ffdb88] text-xs md:text-sm font-medium text-center mt-1 mb-2">
                      {socio.funcao}
                    </p>
                  </div>
                  <p className="text-gray-300 text-sm md:text-base leading-relaxed text-center flex-grow">
                    {socio.descricao}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
