import { BrowserRouter, Routes, Route } from "react-router-dom"
import EmpresasPage from "./pages/EmpresasPage"
import NovaEmpresaPage from "./pages/NovaEmpresaPage"
import EmpresaDetalhePage from "./pages/EmpresaDetalhePage"
import NotasFiscaisPage from "./pages/NotasFiscaisPage"
import NovaNotaFiscalPage from "./pages/NovaNotaFiscalPage"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<EmpresasPage />} />
        <Route path="/empresas/nova" element={<NovaEmpresaPage />} />
        <Route path="/empresas/:empresaId" element={<EmpresaDetalhePage />} />
        <Route path="/empresas/:empresaId/notas" element={<NotasFiscaisPage />} />
        <Route path="/empresas/:empresaId/notas/nova" element={<NovaNotaFiscalPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
