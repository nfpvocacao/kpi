import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  Globe2,
  Award,
  Sliders,
  Loader2,
  AlertCircle,
  BarChart3,
  Layers
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { useSupabaseMacros } from '../../hooks/useSupabaseMacros';
import { formatarMoeda } from '../../data/mockDatabase';

interface TabMacrosProps {
  selectedYears?: number[];
  selectedMonths?: number[];
}

export const TabMacros: React.FC<TabMacrosProps> = ({
  selectedYears = [2026],
  selectedMonths = [1, 2, 3, 4, 5, 6]
}) => {
  const [agruparRaiz, setAgruparRaiz] = useState<boolean>(true);
  const [radarModalidade, setRadarModalidade] = useState<'AUTOMATIZADO' | 'CADASTRO'>('AUTOMATIZADO');
  const [radarOrdem, setRadarOrdem] = useState<'GANHO' | 'VALOR'>('GANHO');

  // Simulador de Escala
  const [simAutomatizados, setSimAutomatizados] = useState<number>(6900);
  const [simRetorno, setSimRetorno] = useState<number>(50);

  const {
    mercadoAnos,
    radarEntidades,
    anoAtual,
    anoAnterior,
    isLoading,
    error
  } = useSupabaseMacros(selectedYears, selectedMonths, agruparRaiz);

  const { atual, anterior, chartData, diffs } = useMemo(() => {
    const rowAtual = mercadoAnos.find(r => r.ano === anoAtual) || null;
    const rowAnt = mercadoAnos.find(r => r.ano === anoAnterior) || null;

    const pct = (a: number, b: number) => (b > 0 ? ((a - b) / b) * 100 : 0);

    const mTotalAtual = Number(rowAtual?.mercado_total || 0);
    const mTotalAnt = Number(rowAnt?.mercado_total || 0);
    const mAutoAtual = Number(rowAtual?.mercado_automatizado || 0);
    const mAutoAnt = Number(rowAnt?.mercado_automatizado || 0);
    const mCadAtual = Number(rowAtual?.mercado_cadastro || 0);
    const mCadAnt = Number(rowAnt?.mercado_cadastro || 0);

    const vTotalAtual = Number(rowAtual?.vocacao_total || 0);
    const vAutoAtual = Number(rowAtual?.vocacao_automatizado || 0);
    const vAutoAnt = Number(rowAnt?.vocacao_automatizado || 0);
    const vCadAtual = Number(rowAtual?.vocacao_cadastro || 0);
    const vCadAnt = Number(rowAnt?.vocacao_cadastro || 0);

    const vDocsAutoAtual = Number(rowAtual?.vocacao_docs_automatizado || 0);
    const vDocsAutoAnt = Number(rowAnt?.vocacao_docs_automatizado || 0);
    const mDocsAutoAtual = Number(rowAtual?.mercado_docs_automatizado || 0);
    const mDocsAutoAnt = Number(rowAnt?.mercado_docs_automatizado || 0);

    const retDocVocAtual = vDocsAutoAtual > 0 ? vAutoAtual / vDocsAutoAtual : 0;
    const retDocVocAnt = vDocsAutoAnt > 0 ? vAutoAnt / vDocsAutoAnt : 0;
    const retDocMercAtual = mDocsAutoAtual > 0 ? mAutoAtual / mDocsAutoAtual : 0;
    const retDocMercAnt = mDocsAutoAnt > 0 ? mAutoAnt / mDocsAutoAnt : 0;

    const shareAutoAtual = mAutoAtual > 0 ? (vAutoAtual / mAutoAtual) * 100 : 0;
    const shareAutoAnt = mAutoAnt > 0 ? (vAutoAnt / mAutoAnt) * 100 : 0;

    const data = mercadoAnos.map(r => ({
      ano: String(r.ano),
      Cadastro: Number((Number(r.mercado_cadastro || 0) / 1e6).toFixed(2)),
      Automatizado: Number((Number(r.mercado_automatizado || 0) / 1e6).toFixed(2)),
      Total: Number((Number(r.mercado_total || 0) / 1e6).toFixed(2))
    }));

    return {
      atual: {
        mTotalAtual,
        vTotalAtual,
        vAutoAtual,
        vCadAtual,
        shareAutoAtual,
        retDocVocAtual,
        retDocMercAtual
      },
      anterior: rowAnt,
      chartData: data,
      diffs: {
        mercadoTotalPct: pct(mTotalAtual, mTotalAnt),
        mercadoAutoPct: pct(mAutoAtual, mAutoAnt),
        mercadoCadPct: pct(mCadAtual, mCadAnt),
        vocAutoPct: pct(vAutoAtual, vAutoAnt),
        vocCadPct: pct(vCadAtual, vCadAnt),
        shareAutoPp: shareAutoAtual - shareAutoAnt,
        retDocVocPct: pct(retDocVocAtual, retDocVocAnt),
        retDocMercPct: pct(retDocMercAtual, retDocMercAnt)
      }
    };
  }, [mercadoAnos, anoAtual, anoAnterior]);

  const radarOrdenado = useMemo(() => {
    const sorted = [...radarEntidades].sort((a, b) => {
      if (radarOrdem === 'VALOR') {
        return radarModalidade === 'AUTOMATIZADO'
          ? Number(b.auto_atual) - Number(a.auto_atual)
          : Number(b.cad_atual) - Number(a.cad_atual);
      }
      return radarModalidade === 'AUTOMATIZADO'
        ? Number(b.auto_diff) - Number(a.auto_diff)
        : Number(b.cad_diff) - Number(a.cad_diff);
    });
    const top12 = sorted.slice(0, 12);
    const vocacaoInTop = top12.some(item => item.chave_cnpj.startsWith('61750246'));
    if (vocacaoInTop) return top12;

    const vocacaoRow = sorted.find(item => item.chave_cnpj.startsWith('61750246'));
    if (vocacaoRow) {
      return [...top12.slice(0, 11), vocacaoRow];
    }
    return top12;
  }, [radarEntidades, radarModalidade, radarOrdem]);

  const simReceitaMensal = simAutomatizados * simRetorno;
  const simReceitaAnual = simReceitaMensal * 12;
  const simPosicao = useMemo(() => {
    if (simReceitaMensal >= 600000) return '1º lugar';
    if (simReceitaMensal >= 430000) return '3º lugar';
    if (simReceitaMensal >= 340000) return '4º lugar';
    if (simReceitaMensal >= 250000) return '6º lugar';
    if (simReceitaMensal >= 150000) return '9º lugar';
    return '27º+';
  }, [simReceitaMensal]);

  const formatPct = (val: number) => `${val >= 0 ? '+' : ''}${val.toFixed(1)}%`;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#003366]" />
        <p className="text-sm font-medium">Apurando visão macro no Supabase...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-amber-900 space-y-2">
        <div className="flex items-center gap-2 font-bold">
          <AlertCircle className="w-5 h-5 text-amber-600" />
          <span>Funções RPC de Macros ainda não configuradas no Supabase</span>
        </div>
        <p className="text-sm">
          Execute o script <code className="bg-amber-100 px-1.5 py-0.5 rounded">scripts/supabase_macros_rpc.sql</code> no SQL Editor do Supabase para habilitar a apuração instantânea.
        </p>
        <p className="text-xs text-amber-700">Detalhe: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. KPIs Macro */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Mercado Estadual ({anoAtual})</span>
            <Globe2 className="w-4 h-4 text-[#003366]" />
          </div>
          <div className="text-2xl font-bold text-[#003366] mt-2">
            R$ {(atual.mTotalAtual / 1e6).toFixed(2).replace('.', ',')} mi
          </div>
          <div className={`text-xs font-semibold mt-1 ${diffs.mercadoTotalPct >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {anterior ? `${formatPct(diffs.mercadoTotalPct)} vs ${anoAnterior}` : 'Sem base anterior'}
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Vocação Total ({anoAtual})</span>
            <Award className="w-4 h-4 text-[#00a8b5]" />
          </div>
          <div className="text-2xl font-bold text-[#003366] mt-2">
            {formatarMoeda(atual.vTotalAtual)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Cad: {formatarMoeda(atual.vCadAtual)} | Auto: {formatarMoeda(atual.vAutoAtual)}
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Market Share Automatizado</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-[#003366] mt-2">
            {atual.shareAutoAtual.toFixed(2).replace('.', ',')}%
          </div>
          <div className={`text-xs font-semibold mt-1 ${diffs.shareAutoPp >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {anterior ? `${diffs.shareAutoPp >= 0 ? '+' : ''}${diffs.shareAutoPp.toFixed(2)} p.p. vs ${anoAnterior}` : '-'}
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Retorno Médio / Doc. Auto</span>
            <BarChart3 className="w-4 h-4 text-[#003366]" />
          </div>
          <div className="text-2xl font-bold text-[#003366] mt-2">
            {formatarMoeda(atual.retDocVocAtual)}
          </div>
          <div className={`text-xs font-semibold mt-1 ${diffs.retDocVocPct >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {anterior ? `${formatPct(diffs.retDocVocPct)} (Mercado: ${formatPct(diffs.retDocMercPct)})` : '-'}
          </div>
        </div>
      </div>

      {/* 2. Evolução do Mercado vs Comparativo Vocação */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-base font-bold text-[#003366]">Evolução do Mercado Estadual (R$ milhões)</h3>
          <p className="text-xs text-slate-500 mb-4">Mesmos meses selecionados no filtro superior, comparados ano a ano</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="ano" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: any) => `R$ ${v} mi`} />
                <Legend />
                <Bar dataKey="Cadastro" fill="#003366" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Automatizado" fill="#00a8b5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-[#003366]">Vocação vs. Mercado (% Crescimento {anoAtual}/{anoAnterior})</h3>
            <p className="text-xs text-slate-500 mb-5">Diferencial de competitividade por modalidade</p>

            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm font-semibold text-slate-700 mb-2">
                  <span>Automatizado</span>
                  <span className={diffs.vocAutoPct >= diffs.mercadoAutoPct ? 'text-emerald-600' : 'text-rose-600'}>
                    {(diffs.vocAutoPct - diffs.mercadoAutoPct).toFixed(1)} p.p. vs mercado
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-20 text-slate-600">Vocação</span>
                    <div className="flex-1 bg-slate-100 rounded h-4 overflow-hidden">
                      <div className="bg-emerald-500 h-4" style={{ width: `${Math.min(100, Math.max(4, Math.abs(diffs.vocAutoPct)))}%` }} />
                    </div>
                    <span className="w-16 text-right font-bold text-emerald-600">{formatPct(diffs.vocAutoPct)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-20 text-slate-600">Mercado</span>
                    <div className="flex-1 bg-slate-100 rounded h-4 overflow-hidden">
                      <div className="bg-slate-400 h-4" style={{ width: `${Math.min(100, Math.max(4, Math.abs(diffs.mercadoAutoPct)))}%` }} />
                    </div>
                    <span className="w-16 text-right font-semibold text-slate-600">{formatPct(diffs.mercadoAutoPct)}</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm font-semibold text-slate-700 mb-2">
                  <span>Cadastro</span>
                  <span className={diffs.vocCadPct >= diffs.mercadoCadPct ? 'text-emerald-600' : 'text-rose-600'}>
                    {(diffs.vocCadPct - diffs.mercadoCadPct).toFixed(1)} p.p. vs mercado
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-20 text-slate-600">Vocação</span>
                    <div className="flex-1 bg-slate-100 rounded h-4 overflow-hidden">
                      <div className={`${diffs.vocCadPct >= 0 ? 'bg-emerald-500' : 'bg-rose-500'} h-4`} style={{ width: `${Math.min(100, Math.max(4, Math.abs(diffs.vocCadPct)))}%` }} />
                    </div>
                    <span className={`w-16 text-right font-bold ${diffs.vocCadPct >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{formatPct(diffs.vocCadPct)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-20 text-slate-600">Mercado</span>
                    <div className="flex-1 bg-slate-100 rounded h-4 overflow-hidden">
                      <div className="bg-[#003366] h-4" style={{ width: `${Math.min(100, Math.max(4, Math.abs(diffs.mercadoCadPct)))}%` }} />
                    </div>
                    <span className="w-16 text-right font-semibold text-slate-700">{formatPct(diffs.mercadoCadPct)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Radar de Movimentação + Simulador de Escala */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold text-[#003366]">Radar: Quem Mais Cresceu ({anoAtual} vs {anoAnterior})</h3>
              <p className="text-xs text-slate-500">Maior ganho absoluto em R$ no período filtrado</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAgruparRaiz(v => !v)}
                className={`text-xs px-2.5 py-1 rounded-lg border font-medium flex items-center gap-1 ${
                  agruparRaiz ? 'bg-[#003366] text-white border-[#003366]' : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {agruparRaiz ? 'Raiz CNPJ (8d)' : 'CNPJ (14d)'}
              </button>
              <select
                value={radarOrdem}
                onChange={e => setRadarOrdem(e.target.value as 'GANHO' | 'VALOR')}
                className="text-xs px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium"
              >
                <option value="GANHO">Ordenar: Maior Ganho</option>
                <option value="VALOR">Ordenar: Valor {anoAtual}</option>
              </select>
              <select
                value={radarModalidade}
                onChange={e => setRadarModalidade(e.target.value as 'AUTOMATIZADO' | 'CADASTRO')}
                className="text-xs px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium"
              >
                <option value="AUTOMATIZADO">Automatizado</option>
                <option value="CADASTRO">Cadastro</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2 w-10">#</th>
                  <th className="py-2">Entidade</th>
                  <th className="py-2 text-right">{anoAnterior}</th>
                  <th className="py-2 text-right">{anoAtual}</th>
                  <th className="py-2 text-right">Ganho</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {radarOrdenado.map((item, idx) => {
                  const ant = radarModalidade === 'AUTOMATIZADO' ? Number(item.auto_anterior) : Number(item.cad_anterior);
                  const atu = radarModalidade === 'AUTOMATIZADO' ? Number(item.auto_atual) : Number(item.cad_atual);
                  const dif = radarModalidade === 'AUTOMATIZADO' ? Number(item.auto_diff) : Number(item.cad_diff);
                  const pos =
                    radarOrdem === 'VALOR'
                      ? (radarModalidade === 'AUTOMATIZADO' ? (item.pos_auto_valor || idx + 1) : (item.pos_cad_valor || idx + 1))
                      : (radarModalidade === 'AUTOMATIZADO' ? (item.pos_auto || idx + 1) : (item.pos_cad || idx + 1));
                  const isVocacao = item.chave_cnpj.startsWith('61750246');
                  return (
                    <tr key={item.chave_cnpj} className={isVocacao ? 'bg-cyan-50/70 font-semibold' : ''}>
                      <td className="py-2 pr-2 text-slate-500 font-semibold">{pos}º</td>
                      <td className="py-2 pr-2 truncate max-w-[180px]" title={item.razao_social}>{item.razao_social}</td>
                      <td className="py-2 text-right text-slate-500">{formatarMoeda(ant)}</td>
                      <td className="py-2 text-right text-slate-800">{formatarMoeda(atu)}</td>
                      <td className={`py-2 text-right font-bold ${dif >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {dif >= 0 ? '+' : ''}{formatarMoeda(dif)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sliders className="w-4 h-4 text-[#003366]" />
              <h3 className="text-base font-bold text-[#003366]">Simulador de Escala (Automatizados)</h3>
            </div>
            <p className="text-xs text-slate-500 mb-5">Projete a receita e a posição simulada no ranking estadual</p>

            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span>Automatizados Plenos</span>
                  <span className="text-[#003366]">{simAutomatizados.toLocaleString('pt-BR')}</span>
                </div>
                <input
                  type="range"
                  min={1000}
                  max={25000}
                  step={100}
                  value={simAutomatizados}
                  onChange={e => setSimAutomatizados(Number(e.target.value))}
                  className="w-full accent-[#003366]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span>Retorno Mensal por Automatizado</span>
                  <span className="text-[#003366]">{formatarMoeda(simRetorno)}</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={80}
                  step={1}
                  value={simRetorno}
                  onChange={e => setSimRetorno(Number(e.target.value))}
                  className="w-full accent-[#003366]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-6">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Receita Mensal</div>
              <div className="text-base font-bold text-[#003366] mt-0.5">{formatarMoeda(simReceitaMensal)}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Receita Anual</div>
              <div className="text-base font-bold text-[#003366] mt-0.5">
                R$ {(simReceitaAnual / 1e6).toFixed(2).replace('.', ',')} mi
              </div>
            </div>
            <div className="p-3 rounded-lg bg-cyan-50 border border-cyan-200">
              <div className="text-[11px] text-cyan-800">Posição Simulada</div>
              <div className="text-base font-bold text-[#003366] mt-0.5">{simPosicao}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
