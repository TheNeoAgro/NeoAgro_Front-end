import { Box, Paper, Typography, Button } from "@mui/material";
import { Link } from "react-router-dom";

export default function NotExists() {
  return (
    <Box
      sx={{
        width: "100vw",
        height: "100vh",
        backgroundColor: "#59B528", // Verde Natural
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Paper
        sx={{
          textAlign: "center",
          width: "340px",
          minHeight: "220px",
          backgroundColor: "#FFFFFF", // branco para contraste
          borderRadius: 3,
          p: 3,
          boxShadow: 4,
        }}
      >
        <Typography variant="h6" color="#05853c" gutterBottom>
          Esta rota não existe
        </Typography>

        <Typography variant="body1" sx={{ mb: 3 }}>
          Deseja ir para a tela de login?
        </Typography>

        <Button
          component={Link}
          to="/"
          variant="contained"
          sx={{
            backgroundColor: "#59B528",
            color: "#FFFFFF",
            fontWeight: "bold",
            borderRadius: 2,
            px: 3,
            py: 1,
            "&:hover": {
              backgroundColor: "#4fa322",
            },
          }}
        >
          Ir para Login
        </Button>
      </Paper>
    </Box>
  );
}
