import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

interface DadoMensal {
  mes: number;
  creditos: number;
}

export const useSupabaseProjecaoTrienalMensais = (ano: number) => {
  const [dados, setDados] = useState<DadoMensal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const { data, error: err } = await supabase
          .from('nfp_projecao_trienal')
          .select('mes, receita_automatizacao')
          .eq('ano', ano)
          .not('mes', 'is', null)
          .order('mes', { ascending: true, nullsFirst: false });

        if (err) throw err;

        const formatted = (data || []).map(r => ({
          mes: r.mes,
          creditos: r.receita_automatizacao || 0
        }));

        setDados(formatted);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro ao buscar dados');
        setDados([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [ano]);

  return { dados, loading, error };
};
