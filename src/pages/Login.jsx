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
  IconButton,
  InputAdornment,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  AccountCircle,
  Lock,
} from "@mui/icons-material";
import { Link as RouterLink, Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../hooks/useAuth";
export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(
    () => localStorage.getItem("neoagro-email") || "",
  );
  const [lembrar, setLembrar] = useState(
    () => !!localStorage.getItem("neoagro-email"),
  );
  const [senha, setSenha] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  if (user) return <Navigate to="/home/dashboard" replace />;
  async function entrar(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await login(email, senha);
      if (lembrar) localStorage.setItem("neoagro-email", email);
      else localStorage.removeItem("neoagro-email");
      navigate("/home/dashboard", { replace: true });
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <AuthLayout>
      <Stack component="form" onSubmit={entrar} spacing={2}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField
          label="E-mail"
          type="email"
          required
          autoComplete="username"
          size="medium"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <AccountCircle />
                </InputAdornment>
              ),
            },
          }}
        />
        <TextField
          label="Senha"
          variant="filled"
          size="medium"
          type={visible ? "text" : "password"}
          required
          autoComplete="current-password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Lock />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
                    onClick={() => setVisible(!visible)}
                  >
                    {visible ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <FormControlLabel
            control={
              <Checkbox
                checked={lembrar}
                onChange={(e) => setLembrar(e.target.checked)}
              />
            }
            label={<Typography variant="body2">Lembrar e-mail</Typography>}
          />
          <Link
            component={RouterLink}
            to="/recsenha"
            underline="hover"
            sx={{ color: "#005EB8", fontSize: 14 }}
          >
            Esqueceu a senha?
          </Link>
        </Box>
        <Button
          variant="contained"
          type="submit"
          fullWidth
          size="large"
          disabled={saving}
          sx={{
            borderRadius: 2,
            py: 1,
            fontWeight: "bold",
            bgcolor: "#238442",
            "&:hover": { bgcolor: "#1b6d35" },
          }}
        >
          {saving ? "Entrando…" : "Entrar"}
        </Button>
      </Stack>
      <Typography variant="body2" sx={{ mt: 3, textAlign: "center" }}>
        Recebeu um código de acesso?
      </Typography>
      <Box sx={{ textAlign: "center" }}>
        <Link
          component={RouterLink}
          to="/register"
          underline="hover"
          sx={{ color: "#005EB8", fontWeight: "bold" }}
        >
          Ativar minha conta
        </Link>
      </Box>
    </AuthLayout>
  );
}
