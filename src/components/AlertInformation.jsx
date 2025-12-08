import React from "react";
import { Box, Paper, Typography, Button, Modal } from "@mui/material";

export default function AlertInformation({ open, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-labelledby="alert-title"
      aria-describedby="alert-description"
    >
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "rgba(0, 0, 0, 0.4)", // fundo escuro translúcido
        }}
      >
        <Paper
          sx={{
            textAlign: "center",
            width: "340px",
            minHeight: "220px",
            backgroundColor: "#FFFFFF",
            borderRadius: 3,
            p: 3,
            boxShadow: 4,
          }}
        >
          <Typography
            id="alert-title"
            variant="h6"
            color="#05853c"
            gutterBottom
          >
            Informação Incompleta
          </Typography>

          <Typography id="alert-description" variant="body1" sx={{ mb: 3 }}>
            Está faltando informação para concluir esta ação.
          </Typography>

          <Button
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
            onClick={onClose}
          >
            Ok
          </Button>
        </Paper>
      </Box>
    </Modal>
  );
}
