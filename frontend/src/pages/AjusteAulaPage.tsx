// Tela 05: Ajuste do Calendário e Anotações

import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { type AulaEdicao, type AulaNavState, type TipoAula } from '../types';
import { ArrowLeft } from 'lucide-react';

const OPCOES: { key: TipoAula; label: string; cor: string }[] = [
  { key: 'normal', label: 'Aula Normal', cor: 'border-emerald-500 bg-emerald-50 text-emerald-800' },
  { key: 'prova', label: 'Prova', cor: 'border-red-500 bg-red-50 text-red-800' },
  { key: 'apresentacao', label: 'Apresentação', cor: 'border-amber-500 bg-amber-50 text-amber-800' },
  { key: 'feriado', label: 'Feriado', cor: 'border-slate-500 bg-slate-100 text-slate-800' },
];

export function AjusteAulaPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const state = useLocation().state as AulaNavState | null;

  const [aula, setAula] = useState<AulaEdicao | null>(null);
  const [tipoAula, setTipoAula] = useState<TipoAula>('normal');
  const [anotacoes, setAnotacoes] = useState('');

  useEffect(() => {
    api.get(`/aulas/${id}/`).then(({ data }) => {
      setAula(data);
      setTipoAula(data.tipoAula);
      setAnotacoes(data.anotacoes || '');
    });
  }, [id]);

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aula) return;
    await api.put(`/aulas/${id}/`, {
      tipoAula,
      anotacoes,
      presencas: aula.presencas,
    });
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-emerald-50/40 p-6 flex items-center justify-center">
      <form onSubmit={handleSalvar} className="w-full max-w-xl bg-white rounded-2xl border border-emerald-100 shadow-sm p-8 space-y-6">
        <div className="flex items-center gap-3">
          <Link to="/" className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Ajustar Dia</h1>
            <p className="text-sm text-gray-500">
              {state?.nomeMateria ? `${state.nomeMateria} • ` : ''}{state?.data || `Aula #${id}`}
            </p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">1. Selecione a categoria</label>
          <div className="grid grid-cols-2 gap-3">
            {OPCOES.map((op) => (
              <button
                type="button"
                key={op.key}
                onClick={() => setTipoAula(op.key)}
                className={`p-3 rounded-xl border-2 text-sm font-semibold cursor-pointer transition ${
                  tipoAula === op.key ? op.cor : 'border-gray-100 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {op.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">2. Anotação do dia</label>
          <textarea
            rows={4}
            value={anotacoes}
            onChange={(e) => setAnotacoes(e.target.value)}
            placeholder="Ex: Prova bimestral - estudar capítulos 1 a 4"
            className="w-full p-3.5 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none resize-none"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer transition"
        >
          Salvar Ajuste no Calendário
        </button>
      </form>
    </div>
  );
}