// App.js
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RutaPrivada from './components/RutaPrivada';
import RecuperarPassword from './pages/RecuperarPassword';
import Registro from './pages/Registro';
import NuevaPassword from './pages/NuevaPassword';
import RegistrarBautismo from './pages/RegistrarBautismo';
import ConsultarBautismo from './pages/ConsultarBautismo';
import InscribirCatequesis from './pages/InscribirCatequesis';
import ConsultarCatequesis from './pages/ConsultarCatequesis';
import MisCatequizados from './pages/MisCatequizados';
import RegistrarMatrimonio from './pages/RegistrarMatrimonio';
import ConsultarMatrimonio from './pages/ConsultarMatrimonio';
import RegistrarAsistencia from './pages/RegistrarAsistencia';
import PeriodosPage from './pages/PeriodosPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<RutaPrivada><Dashboard /></RutaPrivada>} />
        <Route path="/Registro" element={<Registro />} />
        <Route path="/recuperar-password" element={<RecuperarPassword />} />
        <Route path="/nuevo-password/:token" element={<NuevaPassword />} />
        <Route path="/registrar-bautismo" element={<RegistrarBautismo />} />
        <Route path="/consultar-bautismo" element={<ConsultarBautismo />} />
        <Route path="/inscribir-catequesis/:id?" element={<InscribirCatequesis />} />
        <Route path="/consultar-catequesis" element={<ConsultarCatequesis />} />
        <Route path="/mis-catequizados" element={<RutaPrivada><MisCatequizados /></RutaPrivada>} />
        <Route path="/registrar-matrimonio/:id?" element={<RegistrarMatrimonio />} />
        <Route path="/consultar-matrimonio" element={<ConsultarMatrimonio />} />
        <Route path="/registrar-asistencia" element={<RegistrarAsistencia />} />
        <Route
  path="/periodos"
  element={
    <RutaPrivada>
      <PeriodosPage />
    </RutaPrivada>
  }
/>
      </Routes>
    </Router>
  );
}

export default App;