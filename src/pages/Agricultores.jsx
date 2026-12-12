import { Box, Paper, Typography } from "@mui/material";
import { PeopleOutline } from "@mui/icons-material";
import { useAuth } from "../hooks/useAuth";
import {
  CompartilhamentosEnviados,
  CompartilhamentosRecebidos,
} from "../components/Compartilhamentos";
export default function Agricultores() {
  const { user } = useAuth();
  const agronomo = user.perfil === "AGRONOMO";
  return (
    <Paper elevation={3} sx={{ borderRadius: 2, overflow: "hidden" }}>
      <Box
        sx={{
          bgcolor: "#238442",
          color: "#fff",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          px: 3,
          py: 2,
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h6" fontWeight={600}>
            {agronomo ? "Agricultores" : "Compartilhamento de dados"}
          </Typography>
          <Typography variant="body2">
            {agronomo
              ? "Selecione um agricultor para acompanhar os registros autorizados"
              : "Escolha quais dados seus agrônomos podem acessar"}
          </Typography>
        </Box>
        <PeopleOutline sx={{ fontSize: 32 }} />
      </Box>
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        {agronomo ? (
          <CompartilhamentosRecebidos />
        ) : (
          <CompartilhamentosEnviados />
        )}
      </Box>
    </Paper>
  );
}
