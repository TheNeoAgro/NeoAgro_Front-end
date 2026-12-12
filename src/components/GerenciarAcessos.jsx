import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { apiFetch } from "../services/api";

function situacao(convite) {
  if (convite.utilizadoEm) return "Utilizado";
  if (convite.revogadoEm) return "Revogado";
  if (new Date(convite.expiraEm) <= new Date()) return "Expirado";
  return "Disponível";
}

export default function GerenciarAcessos() {
  const [permitido, setPermitido] = useState(false);
  const [convites, setConvites] = useState([]);
  const [email, setEmail] = useState("");
  const [perfil, setPerfil] = useState("AGRICULTOR");
  const [dias, setDias] = useState(7);
  const [emitido, setEmitido] = useState(null);
  const [revogar, setRevogar] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function carregar() {
      try {
        const permissao = await apiFetch("/api/convites/permissao", {
          signal: controller.signal,
        });
        setPermitido(permissao.gerenciar);
        if (permissao.gerenciar)
          setConvites(
            await apiFetch("/api/convites", { signal: controller.signal }),
          );
      } catch (error) {
        if (error.name !== "AbortError") setError(error.message);
      }
    }
    carregar();
    return () => controller.abort();
  }, []);

  async function gerar(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    setCopiado(false);
    try {
      const novo = await apiFetch("/api/convites", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          perfil,
          dias: Number(dias),
        }),
      });
      setEmitido(novo);
      setConvites((anteriores) => [novo.convite, ...anteriores].slice(0, 100));
      setEmail("");
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }
  async function confirmarRevogacao() {
    setError("");
    setSaving(true);
    try {
      await apiFetch(`/api/convites/${revogar.id}`, { method: "DELETE" });
      setConvites((anteriores) =>
        anteriores.map((c) =>
          c.id === revogar.id
            ? { ...c, revogadoEm: new Date().toISOString() }
            : c,
        ),
      );
      if (emitido?.convite.id === revogar.id) setEmitido(null);
      setRevogar(null);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }
  async function copiar() {
    try {
      await navigator.clipboard.writeText(emitido.codigo);
      setCopiado(true);
    } catch {
      setError(
        "Não foi possível copiar automaticamente. Selecione e copie o código abaixo.",
      );
    }
  }

  if (!permitido)
    return error ? (
      <Alert severity="error">
        Não foi possível consultar a gestão de acessos: {error}
      </Alert>
    ) : null;
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, maxWidth: 900 }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h6">Códigos de acesso</Typography>
          <Typography color="text.secondary" mt={1}>
            Gere um código e entregue ao usuário para ativar a conta com o
            e-mail indicado.
          </Typography>
        </Box>
        {error && <Alert severity="error">{error}</Alert>}
        <Stack component="form" spacing={2} onSubmit={gerar}>
          <TextField
            required
            type="email"
            label="E-mail do convidado"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 254 } }}
          />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              fullWidth
              select
              label="Perfil do usuário"
              value={perfil}
              onChange={(e) => setPerfil(e.target.value)}
            >
              <MenuItem value="AGRICULTOR">Agricultor(a)</MenuItem>
              <MenuItem value="AGRONOMO">Agrônomo(a)</MenuItem>
            </TextField>
            <TextField
              fullWidth
              required
              type="number"
              label="Validade do código (dias)"
              value={dias}
              onChange={(e) => setDias(e.target.value)}
              slotProps={{ htmlInput: { min: 1, max: 30, step: 1 } }}
            />
          </Stack>
          <Typography variant="body2" color="text.secondary">
            Ativar uma conta não concede acesso aos dados de outro agricultor.
          </Typography>
          <Button
            type="submit"
            variant="contained"
            disabled={saving || !!emitido}
            sx={{ alignSelf: "flex-start" }}
          >
            Gerar código
          </Button>
        </Stack>
        {emitido && (
          <Stack
            spacing={2}
            sx={{ p: 2, bgcolor: "action.hover", borderRadius: 2 }}
          >
            <Alert severity="success">
              Código gerado para {emitido.convite.email}. Copie agora: ele não
              será exibido novamente após fechar ou sair desta página.
            </Alert>
            <TextField
              label="Código gerado"
              value={emitido.codigo}
              multiline
              slotProps={{ input: { readOnly: true } }}
            />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
              <Button variant="outlined" onClick={copiar}>
                {copiado ? "Código copiado" : "Copiar código"}
              </Button>
              <Button onClick={() => setEmitido(null)}>
                Já guardei o código
              </Button>
            </Stack>
          </Stack>
        )}
        <Box>
          <Typography variant="subtitle1" mb={2}>
            Últimos códigos gerados
          </Typography>
          {!convites.length && (
            <Typography color="text.secondary">
              Nenhum código gerado ainda.
            </Typography>
          )}
          <Stack spacing={1.5}>
            {convites.map((convite) => {
              const status = situacao(convite);
              return (
                <Paper key={convite.id} variant="outlined" sx={{ p: 2 }}>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    alignItems={{ sm: "center" }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ overflowWrap: "anywhere" }}>
                        {convite.email}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {convite.perfil === "AGRONOMO"
                          ? "Agrônomo(a)"
                          : "Agricultor(a)"}{" "}
                        · Validade:{" "}
                        {new Date(convite.expiraEm).toLocaleString("pt-BR")}
                      </Typography>
                    </Box>
                    <Chip
                      label={status}
                      color={status === "Disponível" ? "success" : "default"}
                      size="small"
                      sx={{ alignSelf: "center" }}
                    />
                    {status === "Disponível" && (
                      <Button
                        color="error"
                        onClick={() => setRevogar(convite)}
                        disabled={saving}
                        aria-label={`Revogar código de ${convite.email}`}
                      >
                        Revogar
                      </Button>
                    )}
                  </Stack>
                </Paper>
              );
            })}
          </Stack>
        </Box>
      </Stack>
      <Dialog open={!!revogar} onClose={() => !saving && setRevogar(null)}>
        <DialogTitle>Revogar código?</DialogTitle>
        <DialogContent>
          O código destinado a {revogar?.email} deixará de ativar contas.
        </DialogContent>
        <DialogActions>
          <Button disabled={saving} onClick={() => setRevogar(null)}>
            Cancelar
          </Button>
          <Button disabled={saving} color="error" onClick={confirmarRevogacao}>
            Confirmar revogação
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
