import { useEffect, useState } from "react";
import { Alert, Button, Stack, TextField } from "@mui/material";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import LockResetIcon from "@mui/icons-material/LockReset";
import { apiFetch, resetCsrf } from "../services/api";

export default function RecSenha() {
  const location = useLocation();
  const navigate = useNavigate();
  const [token] = useState(() => new URLSearchParams(location.hash.slice(1)).get("token") || "");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [feito, setFeito] = useState(false);
  useEffect(() => { if (location.hash) navigate("/recsenha", { replace: true }); }, [location.hash, navigate]);
  async function enviar(event) {
    event.preventDefault(); setErro(""); setMensagem("");
    if (token && senha !== confirmacao) { setErro("As senhas precisam ser iguais."); return; }
    setOcupado(true);
    try {
      const resposta = await apiFetch(token ? "/api/auth/recuperacao/redefinir" : "/api/auth/recuperacao", {
        method: "POST", body: JSON.stringify(token ? { token, senha } : { email: email.trim() }),
      });
      if (token) { resetCsrf(); setSenha(""); setConfirmacao(""); setFeito(true); }
      else setMensagem(resposta.message + (resposta.entrega === "local" ? " Nesta prévia, consulte a mensagem na caixa local do servidor." : " Confira também a pasta de spam."));
    } catch (error) { setErro(error.message); }
    finally { setOcupado(false); }
  }
  return <AuthLayout title={token ? "Nova senha" : "Recuperar senha"} description={token ? "Escolha uma nova senha para sua conta" : "Informe o e-mail usado no seu cadastro"} icon={LockResetIcon}>
    <Stack component="form" spacing={3} onSubmit={enviar}>
      {erro && <Alert severity="error">{erro}</Alert>}
      {mensagem && <Alert severity="info">{mensagem}</Alert>}
      {feito ? <Alert severity="success">Senha alterada. Entre novamente com sua nova senha.</Alert> : <>
        {token ? <>
          <TextField required label="Nova senha" type="password" autoComplete="new-password" value={senha} onChange={e => setSenha(e.target.value)} helperText="Pelo menos 10 caracteres; no máximo 72 bytes." slotProps={{ htmlInput: { minLength: 10, maxLength: 72 } }} />
          <TextField required label="Confirmar nova senha" type="password" autoComplete="new-password" value={confirmacao} onChange={e => setConfirmacao(e.target.value)} />
        </> : <TextField required label="E-mail" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} slotProps={{ htmlInput: { maxLength: 254 } }} />}
        <Button type="submit" variant="contained" disabled={ocupado}>{ocupado ? "Aguarde…" : token ? "Salvar nova senha" : "Enviar link de recuperação"}</Button>
      </>}
      {token && !feito && <Button component={Link} to="/recsenha" onClick={() => window.location.assign("/recsenha")}>Solicitar outro link</Button>}
      <Button component={Link} to="/">Voltar ao login</Button>
    </Stack>
  </AuthLayout>;
}
