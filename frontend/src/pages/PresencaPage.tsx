// Tela 06: Cadastro de Presença e Faltas

import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { type AulaEdicao, type AulaNavState, type Presenca, type StatusPresenca } from '../types';
import { ArrowLeft } from 'lucide-react';

export function PresencaPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const state = useLocation().state as AulaNavState | null;

  const [aula, setAula] = useState<AulaEdicao | null>(null);
  const [presencas, setPresencas] = useState<Presenca[]>([]);

  useEffect(() => {
    api.get(`/aulas/${id}/`).then(({ data }) => {
      setAula(data);
      setPresencas(data.presencas);
    });
  }, [id]);

  const alterarStatus = (presencaId: number, status: StatusPresenca) => {
    setPresencas((prev) =>
      prev.map((p) => (p.id === presencaId ? { ...p, status } : p))
    );
  };

  const handleConfirmar = async () => {
    if (!aula) return;
    await api.put(`/aulas/${id}/`, {
      tipoAula: aula.tipoAula,
      anotacoes: aula.anotacoes,
      presencas,
    });
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-emerald-50/40 p-6 flex items-center justify-center">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-emerald-100 shadow-sm p-8 space-y-6">
        <div className="flex items-center gap-3">
          <Link to="/" className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Cadastrar Presença</h1>
            <p className="text-sm text-gray-500">
              {state?.nomeMateria ? `${state.nomeMateria} • ` : ''}{state?.data || `Aula #${id}`}
            </p>
          </div>
        </div>

        <p className="text-sm font-medium text-gray-700">Confirme sua situação na aula do dia:</p>

        <div className="space-y-3">
          {presencas.map((p, index) => (
            <div key={p.id} className="p-4 rounded-xl border border-gray-200 flex items-center justify-between">
              <span className="font-semibold text-gray-800">
                {state?.nomeMateria || `Bloco ${index + 1}`}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => alterarStatus(p.id, 'presente')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition ${
                    p.status === 'presente'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-emerald-50'
                  }`}
                >
                  Presente
                </button>
                <button
                  onClick={() => alterarStatus(p.id, 'faltou')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition ${
                    p.status === 'faltou'
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-red-50'
                  }`}
                >
                  Faltei
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={handleConfirmar}
          className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer transition"
        >
          Confirmar Presença
        </button>
      </div>
    </div>
  );
}