import { apiFetch } from "./api";

export function consultarSensores(horas, pagina, signal, sensorId = null) {
  return apiFetch(sensorId == null ? `/api/iot/painel?horas=${horas}&pagina=${pagina}` : `/api/sensores/${sensorId}/painel?horas=${horas}&pagina=${pagina}`, { signal, cache: "no-store" });
}

export async function exportarSensores(horas, sensorId = null) {
  // apiFetch interpreta JSON; o download usa a mesma sessao, sem transmitir a chave da ESP32.
  const response = await fetch(sensorId == null ? `/api/iot/exportar?horas=${horas}` : `/api/sensores/${sensorId}/exportar?horas=${horas}`, {
    credentials: "same-origin", cache: "no-store", signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) {
    if (response.status === 401) window.dispatchEvent(new Event("neoagro:session-expired"));
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Não foi possível exportar as leituras.");
  }
  return response.blob();
}
