import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RecSenha from "./pages/RecSenha";
import NotExists from "./pages/NotExists";
import Home from "./pages/Home";
import CadTerrenos from "./pages/Terrenos";
import Dashboard from "./pages/Dashboard";
import Agricultores from "./pages/Agricultores";
import Cultivos from "./pages/Cultivos";
import Configuracoes from "./pages/Configuracoes";
import Exportar from "./pages/Exportar";
import Analises from "./pages/Analises";
import Sementes from "./pages/Sementes";
import Fertilizantes from "./pages/Fertilizantes";
import Agrotoxicos from "./pages/Agrotoxicos";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* rotas públicas */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/recsenha" element={<RecSenha />} />
        <Route path="*" element={<NotExists />} />

        {/* rotas internas dentro do layout Home */}
        <Route path="/home" element={<Home />}>
          <Route path="cadterreno" element={<CadTerrenos />} />
          <Route path="dashboard" element={<Dashboard/>} />
          <Route path="agricultores" element={<Agricultores/>} />
          <Route path="Cultivos" element={<Cultivos/>} />
          <Route path="Agrotoxicos" element={<Agrotoxicos/>} />
          <Route path="Fertilizantes" element={<Fertilizantes/>} />
          <Route path="Sementes" element={<Sementes/>} />
          <Route path="Analises" element={<Analises/>} />
          <Route path="Exportar" element={<Exportar/>} />
          <Route path="Configuracoes" element={<Configuracoes/>} />
          {/* você pode adicionar mais páginas internas aqui */}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
