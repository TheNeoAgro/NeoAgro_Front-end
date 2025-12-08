import React from "react";
import {
  Box,
  Grid,
  Card,
  Typography,
  Button,
  Avatar,
  Divider,
  Chip,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { styled } from "@mui/system";
import { href, Navigate, useNavigate } from "react-router-dom";

// Botão flexível & responsivo
const QuickActionButton = styled(Button)(({ theme }) => ({
  height: 90,
  color: "#fff",
  flexDirection: "column",
  fontWeight: 600,
  borderRadius: theme.shape.borderRadius * 2,
  transition: ".25s",
  "&:hover": { transform: "scale(.98)", opacity: .95 },
}));

export default function App() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.down("md"));
  const navigate = useNavigate(); 

  const statsCards = [
    { icon: "🏞️", label: "Terrenos", value: "24", bg: "#e8f5e9" },
    { icon: "👤", label: "Agricultores", value: "48", bg: "#e3f2fd" },
    { icon: "🌱", label: "Cultivos Ativos", value: "15", bg: "#fff8e1" },
    { icon: "⚠️", label: "Alertas", value: "3", bg: "#ffebee" },
  ];

  const weather = [
    { day: "Amanhã", temp: "26°C", icon: "🌧️" },
    { day: "Qua", temp: "30°C", icon: "☀️" },
    { day: "Qui", temp: "32°C", icon: "☀️" },
    { day: "Sex", temp: "28°C", icon: "☁️" },
    { day: "Sáb", temp: "25°C", icon: "🌧️" },
  ];

  const recent = [
    {
      icon: "🌱",
      title: "Novo cultivo registrado",
      desc: "Soja plantada no terreno Fazenda São João",
      time: "2h atrás",
      bg: "#e8f5e9",
    },
    {
      icon: "💧",
      title: "Aplicação de fertilizante",
      desc: "NPK 10-10-10 aplicado em 5 hectares",
      time: "Ontem 15:30",
      bg: "#e3f2fd",
    },
    {
      icon: "⚠️",
      title: "Alerta de praga",
      desc: "Lagarta-do-cartucho detectada no terreno 12",
      time: "Ontem 16:15",
      bg: "#fff8e1",
    },
  ];

  const alerts = [
    { icon: "⚠️", title: "Prazo fertilizante", desc: "Vence em 5 dias", time: "Hoje 08:30", bg: "#ffebee" },
    { icon: "☁️", title: "Chuva forte prevista", desc: "Próximos 2 dias", time: "Ontem 18:45", bg: "#ffcdd2" },
    { icon: "🐛", title: "Infestação", desc: "Pulgão identific. terreno 3", time: "Ontem 14:20", bg: "#fbe9e7" },
  ];

  const quick = [
    { icon: "➕", label: "Novo Terreno", color: "#4caf50", to:"/home/cadterreno" },
    { icon: "👤", label: "Novo Agricultor", color: "#8bc34a", to:"/home/agricultores" },
    { icon: "🌱", label: "Novo Cultivo", color: "#cddc39", to:"/home/cultivos" },
    { icon: "📄", label: "Relatório", color: "#2196f3", to:"/home/analises" },
  ];

  return (
    <Box  width={"100%"} sx={{ bgcolor: "#f5f5f5", minHeight:"95%" }}>

      {/* STATS CARDS */}
      <Grid container spacing={1}  mb={2}  alignItems={"center"} justifyContent={"center"}>
        {statsCards.map((c, i) => (
          <Grid key={i} item  sx={{width: isMobile ? "100%" : "23%" }} >
            <Card sx={{ p:1,height: "100%" , display:"flex", alignItems:"center",flexDirection: "row",minHeight: 72, flex:1, gap:1, borderRadius:2 }}>
              <Avatar sx={{ bgcolor:c.bg, width:48, height:48, fontSize:25 }}>{c.icon}</Avatar>
              <Box>
                <Typography variant="caption" color="text.secondary">{c.label}</Typography>
                <Typography variant="h6" fontWeight={700}>{c.value}</Typography>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* LAYOUT PRINCIPAL */}
      <Grid container spacing={2} mb={2}  alignItems={"center"} justifyContent={"center"}>

        {/* CLIMA */}
        <Grid item sx={{width: isMobile ? "100%" : "40%" }}>
          <Card sx={{ p:5, bgcolor:"#05853c", color:"#fff", borderRadius:2 }}>
            <Typography variant="h6" fontWeight={600}>🌥 Previsão do Tempo</Typography>
            <Typography variant="h2" fontWeight={700}>28°C</Typography>
            <Typography mb={2}>Parcialmente nublado</Typography>

            <Divider sx={{ my:2, borderColor:"rgba(255,255,255,.3)" }} />

            <Box display="flex" justifyContent="space-between" textAlign="center">
              {weather.map((w,i)=>(
                <Box key={i} flex={1}>
                  <Typography variant="caption">{w.day}</Typography>
                  <Typography fontSize={28}>{w.icon}</Typography>
                  <Typography fontWeight={600}>{w.temp}</Typography>
                </Box>
              ))}
            </Box>
          </Card>
        </Grid>

        {/* ATIVIDADES */}
        <Grid item  sx={{width: isMobile ? "100%" : "53%" }}>
          <Card sx={{ p:2,  borderRadius:2 }}>
            <Box display="flex" justifyContent="space-between" mb={1}>
              <Typography variant="h6" fontWeight={700}>Atividades Recentes</Typography>
            </Box>

            {recent.map((r,i)=>(
              <Box key={i}>
                <Box display="flex" gap={2} py={1.3} alignItems="center">
                  <Avatar sx={{bgcolor:r.bg}}>{r.icon}</Avatar>
                  <Box flex={1}>
                    <Typography fontWeight={600} noWrap>{r.title}</Typography>
                    <Typography variant="body2" noWrap color="text.secondary">{r.desc}</Typography>
                    <Typography variant="caption" color="text.disabled">{r.time}</Typography>
                  </Box>
                </Box>
                {i < recent.length-1 && <Divider />}
              </Box>
            ))}
          </Card>
        </Grid>

        {/* MAPA */}
        <Grid container spacing={2}  mb={2}  alignItems={"center"} justifyContent={"center"} width={"100%"}> 
          <Grid item  sx={{width: isMobile ? "100%" : "40%" }}>
            <Card sx={{ p:3, height:"100%",  borderRadius:2}}>
              <Typography variant="h6" fontWeight={700} mb={2}>Localização dos Terrenos</Typography>
              <Box sx={{
                height:260,
                bgcolor:"#ddd",
                borderRadius:2,
                border:"2px dashed #999",
                display:"flex",
                flexDirection:"column",
                alignItems:"center",
                justifyContent:"center",
                gap:2
              }}>
                <Typography fontSize={50}>🗺️</Typography>
                <Typography color="text.secondary">Mapa Interativo</Typography>
                <Button variant="contained" sx={{bgcolor:"#05853c"}}>Abrir Mapa</Button>
              </Box>
            </Card>
          </Grid>

          {/* ALERTAS */}
          <Grid item  sx={{width: isMobile ? "100%" : "53%" }}>
            <Card sx={{ p:3, height:"100%" , borderRadius:2}}>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="h6" fontWeight={700}>Alertas</Typography>
                <Chip label={alerts.length} color="error"/>
              </Box>
              
              {alerts.map((a,i)=>(
                <Box key={i}>
                  <Box display="flex" gap={2} py={1.3} alignItems="center">
                    <Avatar sx={{bgcolor:a.bg}}>{a.icon}</Avatar>
                    <Box flex={1}>
                      <Typography fontWeight={600} noWrap>{a.title}</Typography>
                      <Typography variant="body2" color="text.secondary" noWrap={isTablet}>
                        {a.desc}
                      </Typography>
                      <Typography variant="caption" color="text.disabled">{a.time}</Typography>
                    </Box>
                  </Box>
                  {i < alerts.length-1 && <Divider />}
                </Box>
              ))}
            </Card>
          </Grid>

        </Grid>


          {/* AÇÕES RÁPIDAS */}
          <Grid  item width={"94.8%"}>
            <Card sx={{ p:3, height:"100%" }}>
              <Typography variant="h6" fontWeight={700} mb={2}>Ações Rápidas</Typography>

              <Grid container spacing={1.5}>
                {quick.map((q,i)=>(
                  <Grid key={i} item sx={{width: isMobile ? "100%" : "23%" }}>
                    <QuickActionButton fullWidth sx={{bgcolor:q.color}} onClick={() => q.to && navigate(q.to)}>
                      <Typography fontSize={30}>{q.icon}</Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {q.label}
                      </Typography>
                    </QuickActionButton>
                  </Grid>
                ))}
              </Grid>

            </Card>
          </Grid>

        </Grid>

    </Box>
  );
}
