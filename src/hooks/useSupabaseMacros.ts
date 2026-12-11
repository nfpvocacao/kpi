import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export interface MacroMercadoAno {
  ano: number;
  mercado_cadastro: number;
  mercado_automatizado: number;
  mercado_consumo_proprio: number;
  mercado_consumidor: number;
  mercado_total: number;
  mercado_docs_cadastro: number;
  mercado_docs_automatizado: number;
  vocacao_cadastro: number;
  vocacao_automatizado: number;
  vocacao_total: number;
  vocacao_docs_cadastro: number;
  vocacao_docs_automatizado: number;
}

export interface MacroRadarEntidade {
  chave_cnpj: string;
  razao_social: string;
  municipio: string;
  area_atuacao: string;
  auto_anterior: number;
  auto_atual: number;
  auto_diff: number;
  pos_auto?: number;
  pos_auto_valor?: number;
  cad_anterior: number;
  cad_atual: number;
  cad_diff: number;
  pos_cad?: number;
  pos_cad_valor?: number;
}

export function useSupabaseMacros(
  selectedYears: number[] = [2026],
  selectedMonths: number[] = [1, 2, 3, 4, 5, 6],
  agruparRaiz: boolean = true
) {
  const [mercadoAnos, setMercadoAnos] = useState<MacroMercadoAno[]>([]);
  const [radarEntidades, setRadarEntidades] = useState<MacroRadarEntidade[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const anoAtual = selectedYears.length > 0 ? Math.max(...selectedYears) : 2026;
  const anoAnterior = anoAtual - 1;
  const monthsKey = (selectedMonths.length > 0 ? selectedMonths : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).join(',');

  useEffect(() => {
    let cancelled = false;

    async function fetchMacros() {
      try {
        setIsLoading(true);
        setError(null);

        const monthsArr = monthsKey.split(',').map(Number);

        const [mercadoRes, radarRes] = await Promise.all([
          supabase.rpc('get_macros_mercado', {
            p_months: monthsArr,
            p_cnpj_vocacao: '61750246'
          }),
          supabase.rpc('get_macros_radar_crescimento', {
            p_ano_atual: anoAtual,
            p_ano_anterior: anoAnterior,
            p_months: monthsArr,
            p_agrupar_raiz: agruparRaiz,
            p_limit: 30
          })
        ]);

        if (mercadoRes.error) throw mercadoRes.error;
        if (radarRes.error) throw radarRes.error;

        if (!cancelled) {
          setMercadoAnos((mercadoRes.data as MacroMercadoAno[]) || []);
          setRadarEntidades((radarRes.data as MacroRadarEntidade[]) || []);
        }
      } catch (err: any) {
        if (!cancelled) {
          console.error('Erro ao carregar dados Macros:', err);
          setError(err?.message || 'Erro ao consultar RPCs de Macros no Supabase.');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchMacros();
    return () => { cancelled = true; };
  }, [anoAtual, anoAnterior, monthsKey, agruparRaiz]);

  return {
    mercadoAnos,
    radarEntidades,
    anoAtual,
    anoAnterior,
    isLoading,
    error
  };
}
