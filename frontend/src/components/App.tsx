// Configuração do React Router

import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { LoginPage } from '../pages/LoginPage';
import { CalendarioPage } from '../pages/CalendarioPage';
import { GradeHorariaPage } from '../pages/GradeHorariaPage';
import { AjusteAulaPage } from '../pages/AjusteAulaPage';
import { PresencaPage } from '../pages/PresencaPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<ProtectedRoute><CalendarioPage /></ProtectedRoute>} />
          <Route path="/grade" element={<ProtectedRoute><GradeHorariaPage /></ProtectedRoute>} />
          <Route path="/aulas/:id/ajuste" element={<ProtectedRoute><AjusteAulaPage /></ProtectedRoute>} />
          <Route path="/aulas/:id/presenca" element={<ProtectedRoute><PresencaPage /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}