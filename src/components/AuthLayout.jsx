import { Box, Paper, Typography } from "@mui/material";
import Logo from "../pages/Logo.png";
// Mantém o cartão central e os cabeçalhos verdes das telas originais.
export default function AuthLayout({
  children,
  title,
  description,
  icon: Icon,
  wide = false,
}) {
  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: title ? "background.default" : "background.paper",
        p: { xs: 2, sm: 3 },
      }}
    >
      <Paper
        elevation={title ? 3 : 1}
        sx={{
          width: "100%",
          maxWidth: wide ? { xs: "100%", md: "70%" } : title ? 520 : 400,
          borderRadius: title ? 2 : 3,
          overflow: "hidden",
        }}
      >
        {title ? (
          <Box
            sx={{
              bgcolor: "#238442",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              px: 3,
              py: 2,
            }}
          >
            <Box>
              <Typography variant="h6" fontWeight={600}>
                {title}
              </Typography>
              <Typography variant="body2">{description}</Typography>
            </Box>
            {Icon && <Icon sx={{ fontSize: 32 }} />}
          </Box>
        ) : (
          <Box sx={{ textAlign: "center", pt: 4 }}>
            <img src={Logo} alt="Logo NeoAgro" width={100} />
            <Typography variant="h4" color="#05853c">
              NeoAgro
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Sistema de Gestão Agrícola
            </Typography>
          </Box>
        )}
        <Box sx={{ p: { xs: 2, sm: title ? 3 : 4 }, pt: title ? 3 : 2 }}>
          {children}
        </Box>
      </Paper>
    </Box>
  );
}
