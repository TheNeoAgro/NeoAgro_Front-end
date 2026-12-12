import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Link,
  Stack,
  TextField,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import { apiFetch } from "../services/api";
export default function Register() {
  const [form, setForm] = useState({
    nome: "",
    email: "",
    senha: "",
    codigoAcesso: "",
    telefone: "",
    termosAceitos: false,
  });
  const [confirmacao, setConfirmacao] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [termos, setTermos] = useState(false);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();
  const change = (field) => (event) =>
    setForm({ ...form, [field]: event.target.value });
  async function salvar(event) {
    event.preventDefault();
    setError("");
    if (form.senha !== confirmacao) {
      setError("As senhas precisam ser iguais.");
      return;
    }
    setSaving(true);
    try {
      await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setDone(true);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <AuthLayout
      wide
      title="Criar Conta"
      description="Preencha seus dados e o código recebido do administrador para ativar sua conta"
      icon={PersonAddAltIcon}
    >
      {done ? (
        <Stack spacing={3}>
          <Alert severity="success">
            Sua conta foi criada. Entre com seu e-mail e senha.
          </Alert>
          <Button variant="contained" onClick={() => navigate("/")}>
            Ir para o login
          </Button>
        </Stack>
      ) : (
        <Box
          component="form"
          onSubmit={salvar}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2.5,
          }}
        >
          {error && (
            <Alert severity="error" sx={{ gridColumn: "1 / -1" }}>
              {error}
            </Alert>
          )}
          <TextField
            required
            label="Nome completo"
            autoComplete="name"
            value={form.nome}
            onChange={change("nome")}
            slotProps={{ htmlInput: { maxLength: 150 } }}
          />
          <TextField
            required
            label="E-mail"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={change("email")}
          />
          <TextField
            required
            label="Código de acesso"
            autoComplete="off"
            value={form.codigoAcesso}
            onChange={change("codigoAcesso")}
            helperText="Informe o código destinado a este e-mail. Ele só pode ser usado uma vez."
            slotProps={{ htmlInput: { maxLength: 128, spellCheck: false } }}
          />
          <TextField
            label="Telefone (opcional)"
            type="tel"
            autoComplete="tel"
            value={form.telefone}
            onChange={change("telefone")}
            slotProps={{ htmlInput: { maxLength: 20 } }}
          />
          <TextField
            required
            label="Senha"
            helperText="Pelo menos 10 caracteres."
            type="password"
            autoComplete="new-password"
            value={form.senha}
            onChange={change("senha")}
            slotProps={{ htmlInput: { minLength: 10, maxLength: 72 } }}
          />
          <TextField
            required
            label="Confirmar senha"
            type="password"
            autoComplete="new-password"
            value={confirmacao}
            onChange={(e) => setConfirmacao(e.target.value)}
          />
          <FormControlLabel
            sx={{ gridColumn: "1 / -1" }}
            control={
              <Checkbox
                required
                checked={form.termosAceitos}
                onChange={(e) =>
                  setForm({ ...form, termosAceitos: e.target.checked })
                }
              />
            }
            label={
              <Typography variant="body2">
                Li e aceito as{" "}
                <Link
                  component="button"
                  type="button"
                  onClick={() => setTermos(true)}
                >
                  condições desta versão de avaliação
                </Link>
                .
              </Typography>
            }
          />
          <Box
            sx={{
              gridColumn: "1 / -1",
              display: "flex",
              gap: 2,
              justifyContent: "flex-end",
              flexWrap: "wrap",
            }}
          >
            <Button component={RouterLink} to="/" variant="outlined">
              Voltar
            </Button>
            <Button
              variant="contained"
              type="submit"
              disabled={saving}
              sx={{ bgcolor: "#238442", "&:hover": { bgcolor: "#1b6d35" } }}
            >
              {saving ? "Ativando conta…" : "Ativar minha conta"}
            </Button>
          </Box>
          <Typography
            variant="body2"
            textAlign="center"
            sx={{ gridColumn: "1 / -1" }}
          >
            Já tem uma conta?{" "}
            <Link component={RouterLink} to="/">
              Entrar
            </Link>
          </Typography>
        </Box>
      )}
      <Dialog open={termos} onClose={() => setTermos(false)}>
        <DialogTitle>Versão de avaliação</DialogTitle>
        <DialogContent>
          <Typography>
            Esta versão está em desenvolvimento. Utilize dados de teste. Seus
            registros ficam no ambiente em que o sistema está instalado e não
            são publicados como alertas regionais. O compartilhamento com outros
            usuários ainda não está disponível. As condições definitivas de uso
            e a política de privacidade serão disponibilizadas antes do uso em
            produção.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTermos(false)}>Entendi</Button>
        </DialogActions>
      </Dialog>
    </AuthLayout>
  );
}
