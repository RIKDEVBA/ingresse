export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-surface/50 backdrop-blur-md border-t border-primary/10 pt-10 pb-6">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center justify-center mb-6">
          <div className="text-center">
            {/* <h3 className="font-teko text-3xl text-primary mb-6 animate-fadeIn">PIRATA FESTIVAL</h3> */}
            <div className="flex justify-center mb-6 animate-fadeIn">
              <a href="https://instagram.com/piratafestival_" target="_blank" rel="noopener noreferrer" 
                 className="text-primary hover:text-white transition-colors duration-300 flex items-center gap-2 text-base bg-[#1A1A1A]/80 px-3 py-2 rounded-full border border-primary/30 hover:border-primary shadow-lg hover:shadow-primary/20 transform hover:scale-105">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.17.06 1.805.249 2.227.419.562.217.96.477 1.382.896.419.42.679.819.896 1.381.17.422.36 1.057.419 2.227.058 1.265.07 1.645.07 4.85s-.012 3.585-.07 4.85c-.06 1.17-.249 1.805-.419 2.227-.217.562-.477.96-.896 1.382-.42.419-.819.679-1.381.896-.422.17-1.057.36-2.227.419-1.265.058-1.645.07-4.85.07s-3.585-.012-4.85-.07c-1.17-.06-1.805-.249-2.227-.419-.562-.217-.96-.477-1.382-.896-.419-.42-.679-.819-.896-1.381-.17-.422-.36-1.057-.419-2.227-.058-1.265-.07-1.645-.07-4.85s.012-3.585.07-4.85c.06-1.17.249-1.805.419-2.227.217-.562.477-.96.896-1.382.42-.419.819-.679 1.381-.896.422-.17 1.057-.36 2.227-.419 1.265-.058 1.645-.07 4.85-.07zm0-2.163c-3.259 0-3.667.014-4.947.072-1.277.058-2.148.261-2.913.558-.789.306-1.459.718-2.126 1.384-.666.667-1.079 1.337-1.384 2.126-.297.765-.5 1.636-.558 2.913-.058 1.28-.072 1.688-.072 4.947s.014 3.667.072 4.947c.058 1.277.261 2.148.558 2.913.306.789.718 1.459 1.384 2.126.667.666 1.337 1.079 2.126 1.384.765.297 1.636.5 2.913.558 1.28.058 1.688.072 4.947.072s3.667-.014 4.947-.072c1.277-.058 2.148-.261 2.913-.558.789-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.337 1.384-2.126.297-.765.5-1.636.558-2.913.058-1.28.072-1.688.072-4.947s-.014-3.667-.072-4.947c-.058-1.277-.261-2.148-.558-2.913-.306-.789-.718-1.459-1.384-2.126-.667-.666-1.337-1.079-2.126-1.384-.765-.297-1.636-.5-2.913-.558-1.28-.058-1.688-.072-4.947-.072z"/>
                  <path d="M12 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.162 6.162 6.162 6.162-2.759 6.162-6.162-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.791-4-4s1.791-4 4-4 4 1.791 4 4-1.791 4-4 4z"/>
                  <circle cx="18.406" cy="5.594" r="1.44"/>
                </svg>
                <span className="font-medium text-sm">@piratafestival_</span>
              </a>
            </div>
          </div>
        </div>
        
        <div className="border-t border-primary/10 pt-6 text-center animate-fadeIn">
          <p className="text-text-secondary text-sm">
            © {currentYear} Pirata Festival. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
