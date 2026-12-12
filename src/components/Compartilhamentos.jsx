import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { ShareOutlined, RefreshOutlined } from "@mui/icons-material";
import { apiFetch } from "../services/api";
import CadastroPage from "./CadastroPage";
import * as cadastros from "../pages/cadastros";

export const modulosCompartilhados = [
  ["terrenos", "Terrenos", cadastros.terrenos],
  ["plantacoes", "Cultivos", cadastros.cultivos],
  ["colheitas", "Colheitas", cadastros.colheitas],
  [
    "aplicacoes-fertilizante",
    "Aplicações de fertilizantes",
    cadastros.aplicacoesFertilizante,
  ],
  [
    "aplicacoes-agrotoxico",
    "Aplicações de agrotóxicos",
    cadastros.aplicacoesAgrotoxico,
  ],
  ["analises-solo", "Análises de solo", cadastros.analises],
  ["sementes", "Cadastro de sementes", cadastros.sementes],
  ["fertilizantes", "Cadastro de fertilizantes", cadastros.fertilizantes],
  ["agrotoxicos", "Cadastro de agrotóxicos", cadastros.agrotoxicos],
];
const formatDate = (value) =>
  value ? value.split("-").reverse().join("/") : "sem limite";
const formatTime = (value) => new Date(value).toLocaleString("pt-BR");
function Escopo({ item }) {
  return (
    <Stack spacing={0.7}>
      <Typography variant="body2">
        {item.permissao === "EDITAR"
          ? "Consultar, cadastrar e editar"
          : "Somente consultar"}{" "}
        ·{" "}
        {item.todosTerrenos
          ? "Todos os terrenos, incluindo novos"
          : `${item.terrenos.length} terreno(s) selecionado(s)`}
      </Typography>
      <Typography variant="body2">
        Período dos registros: {formatDate(item.inicioRegistros)} até{" "}
        {formatDate(item.fimRegistros)}
      </Typography>
      <Typography variant="body2">
        Acesso até {formatTime(item.expiraEm)}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {modulosCompartilhados
          .filter(([id]) => item.modulos.includes(id))
          .map(([, label]) => label)
          .join(" · ")}
      </Typography>
    </Stack>
  );
}
const novoFormulario = () => ({
  emailAgronomo: "",
  modulos: [],
  terrenos: [],
  todosTerrenos: false,
  permissao: "CONSULTAR",
  inicioRegistros: "",
  fimRegistros: "",
  expiraEm: "",
});

export function CompartilhamentosEnviados() {
  const [form, setForm] = useState(novoFormulario);
  const [items, setItems] = useState([]);
  const [terrenos, setTerrenos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState(null);
  const [revogar, setRevogar] = useState(null);
  const change = (field, value) =>
    setForm((old) => ({ ...old, [field]: value }));
  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch("/api/compartilhamentos/enviados"),
      apiFetch("/api/terrenos"),
    ])
      .then(([rows, fields]) => {
        if (active) {
          setItems(rows);
          setTerrenos(fields);
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  function revisar(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!form.modulos.length)
      return setError("Selecione pelo menos um tipo de dado.");
    if (!form.todosTerrenos && !form.terrenos.length)
      return setError("Selecione os terrenos ou marque todos os terrenos.");
    if (
      form.inicioRegistros &&
      form.fimRegistros &&
      form.inicioRegistros > form.fimRegistros
    )
      return setError(
        "Revise o período dos registros: o início deve ser anterior ou igual ao fim.",
      );
    const expiration = new Date(form.expiraEm);
    if (!Number.isFinite(expiration.getTime()) || expiration <= new Date())
      return setError("Informe uma validade de acesso futura.");
    setReview({
      ...form,
      emailAgronomo: form.emailAgronomo.trim(),
      terrenos: form.todosTerrenos ? [] : form.terrenos,
      inicioRegistros: form.inicioRegistros || null,
      fimRegistros: form.fimRegistros || null,
      expiraEm: expiration.toISOString(),
    });
  }
  async function confirmar() {
    setBusy(true);
    setError("");
    try {
      const item = await apiFetch("/api/compartilhamentos", {
        method: "POST",
        body: JSON.stringify(review),
      });
      setItems((old) => [item, ...old]);
      setForm(novoFormulario());
      setReview(null);
      setNotice(
        "Compartilhamento criado. O agrônomo já pode consultar os dados autorizados.",
      );
    } catch (e) {
      setError(e.message);
      setReview(null);
    } finally {
      setBusy(false);
    }
  }
  async function removerAcesso() {
    setBusy(true);
    setError("");
    try {
      await apiFetch(`/api/compartilhamentos/${revogar.id}/revogar`, {
        method: "POST",
      });
      setItems((old) =>
        old.map((item) =>
          item.id === revogar.id ? { ...item, status: "REVOGADO" } : item,
        ),
      );
      setNotice(
        "Acesso revogado. Novas consultas e alterações estão bloqueadas.",
      );
      setRevogar(null);
    } catch (e) {
      setError(e.message);
      setRevogar(null);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Stack spacing={3}>
      {loading && (
        <CircularProgress aria-label="Carregando compartilhamentos" />
      )}
      {error && <Alert severity="error">{error}</Alert>}
      {notice && (
        <Alert severity="success" onClose={() => setNotice("")}>
          {notice}
        </Alert>
      )}
      <Box component="form" onSubmit={revisar}>
        <Stack spacing={2}>
          <Typography variant="h6">Compartilhar com um agrônomo</Typography>
          <TextField
            required
            type="email"
            label="E-mail do agrônomo"
            value={form.emailAgronomo}
            onChange={(e) => change("emailAgronomo", e.target.value)}
            helperText="Use o e-mail de uma conta de agrônomo já ativada."
          />
          <Box
            component="fieldset"
            sx={{
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 1,
              px: 2,
            }}
          >
            <Typography component="legend" variant="body2">
              Dados que deseja compartilhar
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              }}
            >
              {modulosCompartilhados.map(([id, label]) => (
                <FormControlLabel
                  key={id}
                  label={label}
                  control={
                    <Checkbox
                      checked={form.modulos.includes(id)}
                      onChange={(e) =>
                        change(
                          "modulos",
                          e.target.checked
                            ? [...form.modulos, id]
                            : form.modulos.filter((v) => v !== id),
                        )
                      }
                    />
                  }
                />
              ))}
            </Box>
          </Box>
          <FormControlLabel
            label="Todos os terrenos, incluindo os que eu cadastrar depois"
            control={
              <Checkbox
                checked={form.todosTerrenos}
                onChange={(e) => change("todosTerrenos", e.target.checked)}
              />
            }
          />
          {!form.todosTerrenos && (
            <TextField
              select
              label="Terrenos compartilhados"
              value={form.terrenos}
              onChange={(e) => change("terrenos", e.target.value)}
              slotProps={{ select: { multiple: true } }}
              helperText={
                !terrenos.length
                  ? "Você ainda não possui terrenos cadastrados."
                  : "Escolha um ou mais terrenos."
              }
            >
              {terrenos.map((t) => (
                <MenuItem key={t.id} value={t.id}>
                  {t.apelido}
                </MenuItem>
              ))}
            </TextField>
          )}
          <TextField
            select
            label="Permissão"
            value={form.permissao}
            onChange={(e) => change("permissao", e.target.value)}
          >
            <MenuItem value="CONSULTAR">Somente consultar</MenuItem>
            <MenuItem value="EDITAR">Consultar, cadastrar e editar</MenuItem>
          </TextField>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              type="date"
              label="Registros a partir de"
              value={form.inicioRegistros}
              onChange={(e) => change("inicioRegistros", e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              type="date"
              label="Registros até"
              value={form.fimRegistros}
              onChange={(e) => change("fimRegistros", e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Stack>
          <TextField
            required
            type="datetime-local"
            label="Acesso válido até"
            value={form.expiraEm}
            onChange={(e) => change("expiraEm", e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            helperText="Horário local. Após este momento, o acesso é bloqueado."
          />
          <Typography variant="body2" color="text.secondary">
            O período limita as datas de plantio, colheita, aplicação e análise.
            Terrenos e cadastros de produtos não têm esse filtro de período. Os
            produtos são cadastros gerais do agricultor, sem filtro por terreno; o controle de estoque
            será acrescentado depois.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Os registros compartilhados incluem o nome do terreno, do cultivo e
            do produto relacionados. A edição não permite excluir registros.
          </Typography>
          <Button
            type="submit"
            variant="contained"
            startIcon={<ShareOutlined />}
            disabled={loading || busy}
            sx={{ alignSelf: "flex-end" }}
          >
            Revisar compartilhamento
          </Button>
        </Stack>
      </Box>
      <Divider />
      <Typography variant="h6">Acessos concedidos</Typography>
      {!loading && !items.length && (
        <Typography color="text.secondary">
          Você ainda não compartilhou seus dados.
        </Typography>
      )}
      {items.map((item) => (
        <Paper variant="outlined" key={item.id} sx={{ p: 2 }}>
          <Stack spacing={1.5}>
            <Stack
              direction="row"
              gap={1}
              justifyContent="space-between"
              flexWrap="wrap"
            >
              <Typography fontWeight={600}>{item.agronomo.nome}</Typography>
              <Chip
                size="small"
                label={
                  item.status === "ATIVO" &&
                  new Date(item.expiraEm) <= new Date()
                    ? "EXPIRADO"
                    : item.status
                }
              />
            </Stack>
            <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
              {item.agronomo.email}
            </Typography>
            <Escopo item={item} />
            {!item.todosTerrenos && (
              <Typography variant="body2">
                Terrenos:{" "}
                {item.terrenos
                  .map(
                    (id) =>
                      terrenos.find((t) => t.id === id)?.apelido ||
                      `Terreno ${id}`,
                  )
                  .join(", ")}
              </Typography>
            )}
            {item.status === "ATIVO" &&
              new Date(item.expiraEm) > new Date() && (
                <Button
                  color="error"
                  onClick={() => setRevogar(item)}
                  sx={{ alignSelf: "flex-end" }}
                >
                  Revogar acesso de {item.agronomo.nome}
                </Button>
              )}
          </Stack>
        </Paper>
      ))}
      <Dialog
        open={!!review}
        onClose={() => !busy && setReview(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Confirmar compartilhamento</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <Typography>Conceder acesso a {review?.emailAgronomo}?</Typography>
            {review && <Escopo item={review} />}
            {review && !review.todosTerrenos && (
              <Typography>
                Terrenos:{" "}
                {review.terrenos
                  .map((id) => terrenos.find((t) => t.id === id)?.apelido)
                  .join(", ")}
              </Typography>
            )}
            <Typography variant="body2">
              Você pode revogar este acesso a qualquer momento.
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button disabled={busy} onClick={() => setReview(null)}>
            Voltar
          </Button>
          <Button variant="contained" disabled={busy} onClick={confirmar}>
            Confirmar compartilhamento
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog open={!!revogar} onClose={() => !busy && setRevogar(null)}>
        <DialogTitle>Revogar acesso?</DialogTitle>
        <DialogContent>
          O agrônomo {revogar?.agronomo.nome} deixará de consultar e editar os
          dados deste compartilhamento.
        </DialogContent>
        <DialogActions>
          <Button disabled={busy} onClick={() => setRevogar(null)}>
            Cancelar
          </Button>
          <Button color="error" disabled={busy} onClick={removerAcesso}>
            Confirmar revogação
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}

function RegistrosCompartilhados({ item, modulo }) {
  const base = modulosCompartilhados.find(([id]) => id === modulo)?.[2];
  const readOnly = item.permissao !== "EDITAR";
  const config = useMemo(
    () =>
      base && {
        ...base,
        originalUrl: base.url,
        url: `/api/compartilhamentos/${item.id}/dados/${modulo}`,
        sources: readOnly
          ? []
          : (base.sources || []).map((source) => ({
              ...source,
              url: `/api/compartilhamentos/${item.id}/referencias/${modulo}/${source.key}`,
            })),
        fields: base.fields.map((field) =>
          field.field === "plantacao"
            ? {
                ...field,
                optionLabel: (row) =>
                  `${row.tipoCultivo} · ${row.terreno?.apelido} · #${row.id}`,
              }
            : field,
        ),
      },
    [base, item.id, modulo, readOnly],
  );
  return config ? (
    <CadastroPage
      config={config}
      readOnly={readOnly}
      allowCreate={modulo !== "terrenos" || item.todosTerrenos}
      allowDelete={false}
      shared
    />
  ) : null;
}
export function CompartilhamentosRecebidos() {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState("");
  const [modulo, setModulo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setItems(await apiFetch("/api/compartilhamentos/recebidos"));
      setVersion((v) => v + 1);
    } catch (e) {
      setError(e.message);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    const timer = setInterval(
      () =>
        setItems((old) => {
          const valid = old.filter((i) => new Date(i.expiraEm) > new Date());
          return valid.length === old.length ? old : valid;
        }),
      1000,
    );
    return () => clearInterval(timer);
  }, []);
  const current = items.find((i) => String(i.id) === selected);
  const currentModule = current?.modulos.includes(modulo) ? modulo : "";
  return (
    <Stack spacing={3}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap={2}
      >
        <Typography variant="h6">
          Agricultores que compartilham comigo
        </Typography>
        <Button
          startIcon={<RefreshOutlined />}
          onClick={load}
          disabled={loading}
        >
          Atualizar
        </Button>
      </Stack>
      {error && <Alert severity="error">{error}</Alert>}
      {loading && <CircularProgress aria-label="Carregando agricultores" />}
      {!loading && !items.length && (
        <Alert severity="info">
          Nenhum compartilhamento ativo. Peça ao agricultor para conceder acesso
          ao e-mail da sua conta.
        </Alert>
      )}
      {!!items.length && (
        <TextField
          select
          label="Agricultor / compartilhamento"
          value={current ? selected : ""}
          onChange={(e) => {
            setSelected(e.target.value);
            setModulo("");
          }}
        >
          {items.map((item) => (
            <MenuItem key={item.id} value={String(item.id)}>
              {item.agricultor.nome} · {item.agricultor.email} · #{item.id}
            </MenuItem>
          ))}
        </TextField>
      )}
      {current && !loading && (
        <>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Stack spacing={1}>
              <Typography fontWeight={600}>
                Dados de {current.agricultor.nome}
              </Typography>
              <Escopo item={current} />
            </Stack>
          </Paper>
          <TextField
            select
            label="Tipo de registro"
            value={currentModule}
            onChange={(e) => setModulo(e.target.value)}
          >
            {modulosCompartilhados
              .filter(([id]) => current.modulos.includes(id))
              .map(([id, label]) => (
                <MenuItem key={id} value={id}>
                  {label}
                </MenuItem>
              ))}
          </TextField>
          {currentModule && (
            <RegistrosCompartilhados
              key={`${current.id}:${currentModule}:${version}`}
              item={current}
              modulo={currentModule}
            />
          )}
        </>
      )}
    </Stack>
  );
}
