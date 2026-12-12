import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "../services/api";
export default function useFetchTableData(url, options = {}, autoFetch = true) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(autoFetch);
  const [error, setError] = useState(null);
  const serializedOptions = JSON.stringify(options);
  const fetchData = useCallback(
    async (signal) => {
      if (!url) return;
      setLoading(true);
      setError(null);
      try {
        const json = await apiFetch(url, {
          ...JSON.parse(serializedOptions),
          signal,
        });
        if (!signal?.aborted) setData(Array.isArray(json) ? json : json.content || []);
      } catch (error) {
        if (error.name !== "AbortError") {
          setData([]);
          setError(error.message);
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [url, serializedOptions],
  );
  useEffect(() => {
    const controller = new AbortController();
    if (autoFetch) fetchData(controller.signal);
    return () => controller.abort();
  }, [fetchData, autoFetch]);
  const deleteItem = async (id) => {
    try {
      await apiFetch(`${url}/${id}`, { method: "DELETE" });
      setData((previous) => previous.filter((row) => row.id !== id));
      setError(null);
      return true;
    } catch (error) {
      setError(error.message);
      return false;
    }
  };
  return { data, loading, error, refetch: fetchData, deleteItem };
}
