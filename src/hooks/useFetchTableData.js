import { useState, useEffect, useCallback } from "react";

/**
 * Hook genérico para buscar dados de um endpoint REST.
 *
 * @param {string} url - endpoint a ser consultado (GET)
 * @param {Object} options - opções extras de fetch (headers, etc)
 * @param {boolean} autoFetch - se true, busca automaticamente ao montar
 *
 * @returns {{ data: Object[], loading: boolean, error: string|null, refetch: Function }}
 */
export default function useFetchTableData(url, options = {}, autoFetch = true) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(autoFetch);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!url) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`Erro na requisição: ${response.status}`);
      }

      const json = await response.json();
      // aceita tanto array puro quanto { content: [...] } (padrão Spring/Page)
      const rows = Array.isArray(json) ? json : json.content ?? [];
      setData(rows);
    } catch (err) {
      console.error("Erro ao buscar dados:", err);
      setError("Não foi possível carregar os dados.");
    } finally {
      setLoading(false);
    }
  }, [url, JSON.stringify(options)]);

  const deleteItem = useCallback(
    async (id) => {
      try {
        const response = await fetch(`${url}/${id}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          throw new Error(`Erro ao excluir: ${response.status}`);
        }

        // remove da lista local sem precisar de novo fetch
        setData((prev) => prev.filter((item) => item.id !== id));
        return true;
      } catch (err) {
        console.error("Erro ao excluir:", err);
        setError("Não foi possível excluir o registro.");
        return false;
      }
    },
    [url]
  );

  useEffect(() => {
    if (autoFetch) {
      fetchData();
    }
  }, [fetchData, autoFetch]);

  return { data, loading, error, refetch: fetchData, deleteItem };
}