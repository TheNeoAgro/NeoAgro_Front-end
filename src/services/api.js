let csrfToken;
let csrfPending;
export async function apiFetch(path, options = {}) {
  const method = options.method || "GET";
  if (!["GET", "HEAD"].includes(method) && !csrfToken) {
    if (!csrfPending)
      csrfPending = fetch("/api/auth/csrf", { credentials: "same-origin" })
        .then(async (response) => {
          if (!response.ok)
            throw new Error("Não foi possível conectar ao servidor.");
          return response.json();
        })
        .finally(() => {
          csrfPending = null;
        });
    csrfToken = await csrfPending;
  }
  let response;
  try {
    response = await fetch(path, {
      ...options,
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        ...(csrfToken && !["GET", "HEAD"].includes(method)
          ? { [csrfToken.headerName]: csrfToken.token }
          : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error(
      "Sem conexão com o servidor. Seus dados não foram enviados. Tente novamente quando a conexão voltar.",
    );
  }
  if (response.status === 204) return null;
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith("/api/auth/"))
      window.dispatchEvent(new Event("neoagro:session-expired"));
    if (response.status === 403) csrfToken = null;
    const error = new Error(
      body.message || "Não foi possível concluir a operação. Tente novamente.",
    );
    error.status = response.status;
    throw error;
  }
  return body;
}
export function resetCsrf() {
  csrfToken = null;
}
