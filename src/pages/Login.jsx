
import React, { useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  Link,
  Paper,
  TextField,
  Typography,
  FilledInput,
  FormControl
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import AccountCircle from "@mui/icons-material/AccountCircle";
import LockIcon from "@mui/icons-material/Lock";
import Logo from "../pages/Logo.png";

export default function AppNeoAgro() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleMouseDownPassword = (event) => { event.preventDefault(); };



  async function cadTerreno(req,res) {
      const response = await fetch()
  }
  // Definindo as cores usadas
  const backgroundColor = "#FFFFFF"; // fundo principal
  const colorButton = "#59B528"; // verde CTA
  const colorLink = "#005EB8"; // azul confiável

  return (
    <Box
      sx={{
        width: "100vw",
        height: "100vh",
        backgroundColor: backgroundColor, // aqui usa a variável certa
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Paper
        sx={{
          width: 400,
          p: 4,
          borderRadius: 3,
          textAlign: "center",
        }}
      >
        {/* Logo */}
        <Box mb={2}>
          <img src={Logo} alt="Logo" width={100} />
          <Typography variant="h4" color="#05853c">
            NeoAgro
          </Typography>
          <Typography variant="subtitle1" color="#838181">
            Sistema de Gestão Agrícola
          </Typography>
        </Box>

        {/* Campo Email */}
        <TextField
          fullWidth
          margin="normal"
          label="E-mail"
          variant="outlined"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <AccountCircle />
              </InputAdornment>
            ),
          }}
        />
        

        {/* Campo Senha */}
        <FormControl fullWidth variant="filled" margin="normal">
          <InputLabel htmlFor="password">Senha</InputLabel>
          <FilledInput
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            startAdornment={
              <InputAdornment position="start">
                <LockIcon />
              </InputAdornment>
            }
            endAdornment={
              <InputAdornment position="end">
                <IconButton
                  onClick={handleClickShowPassword}
                  onMouseDown={handleMouseDownPassword}
                  edge="end"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            }
          />
        </FormControl>

        {/* Lembrar-me e Esqueceu senha */}
        <Grid
          container
          justifyContent="space-between"
          alignItems="center"
          sx={{ mt: 1, mb: 2 }}
        >
          <FormControlLabel
            control={<Checkbox color="primary" />}
            label="Lembrar-me"
          />
          <Link href="/recsenha" underline="hover" sx={{ color: colorLink }}>
            Esqueceu a senha?
          </Link>
        </Grid>

        {/* Botão Entrar */}
        <Button
          variant="contained"
          fullWidth
          size="large"
          sx={{
            borderRadius: 2,
            py: 1,
            fontWeight: "bold",
            backgroundColor: colorButton, // corrigido
            "&:hover": { backgroundColor: "#4fa322" },
          }}
          href="/home"
        >
          Entrar
        </Button>

        {/* Rodapé */}
        <Typography variant="body2" sx={{ mt: 3 }}>
          Não tem uma conta?
        </Typography>
        <nav>
          <Link href="/register" underline="hover" sx={{ color: colorLink }}>
            <Typography fontWeight="bold">Cadastre-se</Typography>
          </Link>
        </nav>
      </Paper>
    </Box>
  );
}
