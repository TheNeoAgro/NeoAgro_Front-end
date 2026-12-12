import { useState } from "react";
import { Box, Tabs, Tab } from "@mui/material";
import CadastroPage from "../components/CadastroPage";
import { aplicacoesFertilizante, aplicacoesAgrotoxico } from "./cadastros";
export default function Aplicacoes() {
  const [tab, setTab] = useState(0);
  return (
    <Box>
      <Tabs
        value={tab}
        onChange={(_, value) => setTab(value)}
        aria-label="Tipo de aplicação"
        variant="scrollable"
        scrollButtons="auto"
        allowScrollButtonsMobile
        sx={{ mb: 3, borderBottom: 1, borderColor: "divider" }}
      >
        <Tab label="Fertilizantes" />
        <Tab label="Agrotóxicos" />
      </Tabs>
      <CadastroPage
        key={tab}
        config={tab ? aplicacoesAgrotoxico : aplicacoesFertilizante}
      />
    </Box>
  );
}
