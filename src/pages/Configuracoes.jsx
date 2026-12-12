import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Paper,
  Stack,
  TextField,
  Typography,
  Switch,
  FormControlLabel,
} from "@mui/material";
import { useAuth } from "../hooks/useAuth";
import { useThemeMode } from "../components/AppTheme";
import { apiFetch } from "../services/api";
import GerenciarAcessos from "../components/GerenciarAcessos";
export default function Configuracoes() {
  const { user, setUser } = useAuth();
  const { mode, toggle } = useThemeMode();
  const [nome, setNome] = useState(user.nome);
  const [telefone, setTelefone] = useState(user.telefone || "");
  const [dataNascimento, setDataNascimento] = useState(
    user.dataNascimento || "",
  );
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);
  async function salvar(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setDone(false);
    try {
      setUser(
        await apiFetch("/api/usuarios/" + user.id, {
          method: "PUT",
          body: JSON.stringify({
            nome,
            telefone,
            dataNascimento: dataNascimento || null,
          }),
        }),
      );
      setDone(true);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4">Configurações</Typography>
        <Typography color="text.secondary" mt={1}>
          Seu perfil e suas preferências.
        </Typography>
      </Box>
      <GerenciarAcessos />
      <Paper variant="outlined" sx={{ p: 3, maxWidth: 680 }}>
        <Stack component="form" spacing={3} onSubmit={salvar}>
          <Typography variant="h6">Dados pessoais</Typography>
          {error && <Alert severity="error">{error}</Alert>}
          {done && <Alert severity="success">Perfil atualizado.</Alert>}
          <TextField
            label="Nome completo"
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
          <TextField
            label="E-mail"
            value={user.email}
            slotProps={{ input: { readOnly: true } }}
            helperText="Alteração de e-mail ainda não disponível."
          />
          <TextField
            label="Telefone"
            value={telefone}
            onChange={(e) => setTelefone(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 20 } }}
          />
          <TextField
            label="Data de nascimento"
            type="date"
            value={dataNascimento}
            onChange={(e) => setDataNascimento(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <Button
            variant="contained"
            type="submit"
            disabled={saving}
            sx={{ alignSelf: "flex-start" }}
          >
            {saving ? "Salvando…" : "Salvar alterações"}
          </Button>
        </Stack>
      </Paper>
      <Paper variant="outlined" sx={{ p: 3, maxWidth: 680 }}>
        <Typography variant="h6" mb={1}>
          Aparência
        </Typography>
        <FormControlLabel
          control={<Switch checked={mode === "dark"} onChange={toggle} />}
          label="Usar modo escuro"
        />
      </Paper>
    </Stack>
  );
}
