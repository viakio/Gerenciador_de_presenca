// Protege rotas privadas e redireciona quem não tem semestre

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { aluno } = useAuth();
  if (!aluno) return <Navigate to="/login" replace />;
  return <>{children}</>;
}