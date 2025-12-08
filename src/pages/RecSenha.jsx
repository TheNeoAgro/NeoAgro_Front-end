import React from "react";
import { Box, Button, Grid, Paper, Typography } from "@mui/material";
import LockResetIcon from "@mui/icons-material/LockReset";
import { Link } from "react-router-dom";

export default function RecSenha() {
    const backgroundColor = "#FFFFFF"; // fundo principal
  const colorButton = "#59B528"; // verde CTA
  const colorLink = "#005EB8"; // azul confiável
  return (
    <Box
      sx={{
        width: "100%",
        height: "100vh", // use 100vh para ocupar toda a tela verticalmente
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start", // center vertical
        backgroundColor: "#f3f4f6",
        p: 5,
      }}
    >
      <Paper
        elevation={3}
        sx={{
            width: "100%",
            maxWidth: '40%', // largura máxima fixa em px é mais controlável
            justifyContent: "center",
            borderRadius: 2,
            overflow: "hidden",
            backgroundColor: "#fff",
        }}
      >
        <Box
          sx={{
            width: "95%",
            backgroundColor: "#2ba23f",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            px: 3,
            py: 2,
          }}
        >
          <Box>
            <Typography variant="h6" color="#fff" fontWeight={600}>
              Recuperar Senha
            </Typography>
            <Typography variant="body2" color="#fff">
              Informe seu e-mail para redefinir sua senha
            </Typography>
          </Box>
          <LockResetIcon sx={{ color: "#fff", fontSize: 50, p: 1 }} />
        </Box>

        {/* Aqui você pode adicionar o campo de e-mail e botão de envio */}
        <Box sx={{ p: 3}}>
            <Grid mb={2}>
                <Typography variant="body1" sx={{ mb: 1 }}>
                    E-mail
                </Typography>
                <input
                    type="email"
                    placeholder="exemplo@dominio.com"
                    style={{
                    width: "95%",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                    fontSize: "16px",
                    outline: "none",
                    }}
                />
            </Grid>
          <Button
            variant="contained"
            fullWidth
            size="large"
            sx={{
                borderRadius: 2,
                py: 1,
                fontWeight: "bold",
                backgroundColor: colorButton, // corrigido
                textTransform:"none",
                "&:hover": { backgroundColor: "#4fa322" },
            }}
        >
          Enviar Código de Recuperação
        </Button>
      <Grid
        container
        direction="row"
        justifyContent="center"
        alignItems="center"
        sx={{ mt: 3 }}
        >
        <Typography variant="body2" sx={{ mr: 1 }}>
            Lembrou sua senha?
        </Typography>

            <Link
                to="/"
                underline="hover"
                sx={{ color: `${colorLink} !important`, fontWeight: "bold" }}
            >
                Faça Login
            </Link>
        </Grid>
        </Box>
      </Paper>
    </Box>
  );
}
