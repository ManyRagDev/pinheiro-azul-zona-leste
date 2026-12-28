import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { paginaDoPortal } from "./rotas-portal";
import { BrowserRouter, Navigate, Routes, Route, useLocation } from "react-router-dom";
import About from "./pages/About";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Contact from "./pages/Contact";
import Privacy from "./pages/Privacy";
import LegalHub from "./pages/LegalHub";
import DataProcessing from "./pages/DataProcessing";
import DataRights from "./pages/DataRights";
import CookiePolicy from "./pages/CookiePolicy";
import TermsOfUse from "./pages/TermsOfUse";
import NotFound from "./pages/NotFound";
import InteligenciaImobiliaria from "./pages/InteligenciaImobiliaria";
import InteligenciaMesaDecisao from "./pages/InteligenciaMesaDecisao";
import InteligenciaImobiliaria3 from "./pages/InteligenciaImobiliaria3";
import InteligenciaImobiliaria4 from "./pages/InteligenciaImobiliaria4";
import Inteligencia5 from "./pages/Inteligencia5";
import Inteligencia6 from "./pages/Inteligencia6";
import PrimeiraInteligencia from "./pages/PrimeiraInteligencia";
import SegundaInteligencia from "./pages/SegundaInteligencia";
import TerceiraInteligencia from "./pages/TerceiraInteligencia";

const queryClient = new QueryClient();

// Ao sair de uma página histórica pelo React Router, carregar a entrada pública
// no endereço atual, inclusive ao voltar ou avançar no navegador.
function Destino() {
  const { pathname } = useLocation();
  const portal = paginaDoPortal(pathname);
  useEffect(() => {
    if (portal) window.location.reload();
  }, [portal, pathname]);
  return portal ? null : <NotFound />;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/index4" element={<Navigate to="/" replace />} />
          <Route path="/inteligencia" element={<InteligenciaImobiliaria />} />
          <Route path="/inteligencia2" element={<InteligenciaMesaDecisao />} />
          <Route path="/inteligencia3" element={<InteligenciaImobiliaria3 />} />
          <Route path="/inteligencia4" element={<InteligenciaImobiliaria4 />} />
          <Route path="/inteligencia5" element={<Inteligencia5 />} />
          <Route path="/inteligencia6" element={<Inteligencia6 />} />
          <Route path="/1inteligencia" element={<PrimeiraInteligencia />} />
          <Route path="/2inteligencia" element={<SegundaInteligencia />} />
          <Route path="/3inteligencia" element={<TerceiraInteligencia />} />
          <Route path="/sobre" element={<About />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/contato" element={<Contact />} />
          <Route path="/legal" element={<LegalHub />} />
          <Route path="/privacidade" element={<Privacy />} />
          <Route path="/tratamento-de-dados" element={<DataProcessing />} />
          <Route path="/direitos-lgpd" element={<DataRights />} />
          <Route path="/cookies" element={<CookiePolicy />} />
          <Route path="/termos" element={<TermsOfUse />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<Destino />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
