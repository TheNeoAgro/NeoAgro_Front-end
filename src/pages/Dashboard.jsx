import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import {
  TerrainOutlined,
  SquareFootOutlined,
  GrassOutlined,
  AgricultureOutlined,
  AddLocationAltOutlined,
  PeopleOutline,
  ScienceOutlined,
  MapOutlined,
  ArrowForward,
  NotificationsNoneOutlined,
} from "@mui/icons-material";
import { apiFetch } from "../services/api";
import { numero, data } from "./cadastros";
const quick = [
  { icon: AddLocationAltOutlined, label: "Novo terreno", to: "cadterreno" },
  { icon: PeopleOutline, label: "Agricultores", to: "agricultores" },
  { icon: GrassOutlined, label: "Novo cultivo", to: "cultivos" },
  { icon: ScienceOutlined, label: "Análises", to: "analises" },
];
export default function Dashboard() {
  const [records, setRecords] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const [version, setVersion] = useState(0);
  const [seeding, setSeeding] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    Promise.all(
      [
        "terrenos",
        "plantacoes",
        "colheitas",
        "aplicacoes-fertilizante",
        "aplicacoes-agrotoxico",
        "ambiente",
      ].map((path) => apiFetch("/api/" + path, { signal: controller.signal })),
    )
      .then((values) =>
        setRecords({
          terrenos: values[0],
          cultivos: values[1],
          colheitas: values[2],
          aplicacoes: [...values[3], ...values[4]],
          avaliacao: values[5].avaliacao,
        }),
      )
      .catch((error) => {
        if (error.name !== "AbortError") setError(error.message);
      });
    return () => controller.abort();
  }, [version]);
  const visible = useMemo(() => {
    if (!records) return null;
    const byTerreno = (row) => !filter || String(row.terreno?.id) === filter;
    return {
      terrenos: records.terrenos.filter(
        (row) => !filter || String(row.id) === filter,
      ),
      cultivos: records.cultivos.filter(byTerreno),
      colheitas: records.colheitas.filter(byTerreno),
      aplicacoes: records.aplicacoes.filter(byTerreno),
    };
  }, [records, filter]);
  const recent = visible
    ? [
        ...visible.cultivos.map((row) => ({
          key: "p" + row.id,
          date: row.criadoEm,
          title: "Cultivo de " + row.tipoCultivo,
          text: row.terreno?.apelido,
          icon: "🌱",
          bg: "#e8f5e9",
          to: "cultivos",
        })),
        ...visible.colheitas.map((row) => ({
          key: "c" + row.id,
          date: row.criadoEm,
          title:
            "Colheita registrada · " +
            numero(row.quantidadeTotalColhida) +
            " kg",
          text: row.terreno?.apelido,
          icon: "🚜",
          bg: "#fff8e1",
          to: "colheitas",
        })),
        ...visible.aplicacoes.map((row) => ({
          key: (row.agrotoxico ? "a" : "f") + row.id,
          date: row.criadoEm,
          title:
            "Aplicação de " +
            (row.agrotoxico?.nomeComercial || row.fertilizante?.nome),
          text: row.terreno?.apelido,
          icon: "💧",
          bg: "#e3f2fd",
          to: "aplicacoes",
        })),
      ]
        .sort((a, b) => String(b.date).localeCompare(String(a.date)))
        .slice(0, 3)
    : [];
  async function exemplo() {
    setSeeding(true);
    setError("");
    try {
      await apiFetch("/api/preview/exemplo", { method: "POST" });
      setVersion((previous) => previous + 1);
    } catch (error) {
      setError(error.message);
    } finally {
      setSeeding(false);
    }
  }
  const stats = [
    {
      icon: TerrainOutlined,
      label: "Terrenos",
      value: visible?.terrenos.length ?? "—",
      bg: "#edf5ee",
      color: "#397548",
    },
    {
      icon: SquareFootOutlined,
      label: "Área total (ha)",
      value: visible
        ? numero(
            visible.terrenos.reduce(
              (sum, row) => sum + (row.areaTotal || 0),
              0,
            ) / 10000,
          )
        : "—",
      bg: "#eef2f5",
      color: "#567385",
    },
    {
      icon: GrassOutlined,
      label: "Cultivos",
      value: visible?.cultivos.length ?? "—",
      bg: "#f1f4e9",
      color: "#73813b",
    },
    {
      icon: AgricultureOutlined,
      label: "Total colhido (kg)",
      value: visible
        ? numero(
            visible.colheitas.reduce(
              (sum, row) => sum + (row.quantidadeTotalColhida || 0),
              0,
            ),
          )
        : "—",
      bg: "#f7f1e7",
      color: "#99733b",
    },
  ];
  return (
    <Stack spacing={2}>
      {error && <Alert severity="error">{error}</Alert>}
      {!records && !error && (
        <CircularProgress aria-label="Carregando dashboard" />
      )}
      {!!records?.terrenos.length && (
        <TextField
          select
          label="Filtrar por terreno"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          slotProps={{
            inputLabel: { shrink: true },
            select: { displayEmpty: true },
          }}
          sx={{
            maxWidth: 300,
            alignSelf: "flex-end",
            bgcolor: "background.paper",
          }}
        >
          <MenuItem value="">Todos os meus terrenos</MenuItem>
          {records.terrenos.map((row) => (
            <MenuItem key={row.id} value={String(row.id)}>
              {row.apelido || "Terreno " + row.id}
            </MenuItem>
          ))}
        </TextField>
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "1fr 1fr",
            lg: "repeat(4, 1fr)",
          },
          gap: 2,
        }}
      >
        {stats.map((card) => (
          <Card
            key={card.label}
            sx={{
              p: 2,
              minHeight: 96,
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              borderRadius: 2,
            }}
          >
            <Avatar
              variant="rounded"
              sx={{
                bgcolor: card.bg,
                color: card.color,
                width: 44,
                height: 44,
                borderRadius: 1.5,
              }}
            >
              <card.icon sx={{ fontSize: 24 }} />
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" color="text.secondary">
                {card.label}
              </Typography>
              <Typography
                sx={{
                  fontSize: 26,
                  fontWeight: 600,
                  lineHeight: 1.3,
                  mt: 0.3,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {card.value}
              </Typography>
            </Box>
          </Card>
        ))}
      </Box>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "5fr 7fr" },
          gap: 2,
          alignItems: "stretch",
        }}
      >
        <Card
          sx={{
            p: 3,
            bgcolor: "#12713e",
            color: "#fff",
            borderRadius: 2,
            minHeight: 240,
            borderColor: "#12713e",
          }}
        >
          <Typography variant="h6" fontWeight={600}>
            <Box component="span" aria-hidden="true" sx={{ mr: 1 }}>
              🌤️
            </Box>
            Previsão do tempo
          </Typography>
          <Typography sx={{ fontSize: 20, fontWeight: 500, mt: 3, mb: 1 }}>
            Aguardando dados do clima
          </Typography>
          <Typography variant="body2">
            A previsão da sua região aparecerá aqui após a configuração do
            serviço.
          </Typography>
          <Divider sx={{ my: 2, borderColor: "rgba(255,255,255,.3)" }} />
          <Typography variant="caption">Serviço ainda não conectado</Typography>
        </Card>
        <Card sx={{ p: 2.5, borderRadius: 2 }}>
          <Typography variant="h6" mb={1}>
            Atividades recentes
          </Typography>
          {recent.length ? (
            recent.map((row, index) => (
              <Box key={row.key}>
                <Box
                  sx={{
                    display: "flex",
                    gap: 2,
                    py: 1.3,
                    alignItems: "center",
                  }}
                >
                  <Avatar
                    variant="rounded"
                    sx={{
                      bgcolor: row.bg,
                      width: 36,
                      height: 36,
                      fontSize: 18,
                      borderRadius: 1.5,
                    }}
                  >
                    <span aria-hidden="true">{row.icon}</span>
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      component={Link}
                      to={"/home/" + row.to}
                      sx={{
                        fontWeight: 600,
                        fontSize: 14,
                        color: "text.primary",
                        textDecoration: "none",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {row.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {row.text}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {data(row.date)}
                    </Typography>
                  </Box>
                </Box>
                {index < recent.length - 1 && <Divider />}
              </Box>
            ))
          ) : (
            <Typography color="text.secondary" sx={{ py: 4 }}>
              Seus plantios, aplicações e colheitas aparecerão aqui.
            </Typography>
          )}
        </Card>
        <Card sx={{ p: 3, borderRadius: 2 }}>
          <Typography variant="h6" mb={2}>
            Localização dos terrenos
          </Typography>
          <Box
            sx={{
              minHeight: 210,
              bgcolor: (theme) =>
                theme.palette.mode === "dark" ? "#252e27" : "#f5f8f5",
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 1.5,
              p: 2,
              textAlign: "center",
            }}
          >
            <MapOutlined
              sx={{
                fontSize: 36,
                color: (theme) =>
                  theme.palette.mode === "dark" ? "#a1b9a5" : "#7d9a82",
              }}
            />
            <Typography color="text.secondary">
              Mapa ainda não disponível
            </Typography>
            <Typography variant="body2">
              {visible?.terrenos.length || 0} terreno(s) no contexto selecionado
            </Typography>
            <Button
              component={Link}
              to="/home/cadterreno"
              variant="text"
              endIcon={<ArrowForward fontSize="small" />}
            >
              Ver terrenos
            </Button>
          </Box>
        </Card>
        <Card sx={{ p: 3, borderRadius: 2 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            <Typography variant="h6">Alertas</Typography>
            <Chip
              label="Em desenvolvimento"
              variant="outlined"
              size="small"
              sx={{ fontSize: 11, height: 24 }}
            />
          </Box>
          <Box sx={{ display: "flex", gap: 2, py: 3 }}>
            <Avatar
              variant="rounded"
              sx={{
                bgcolor: "#fbf4e5",
                color: "#a17b2d",
                width: 40,
                height: 40,
                borderRadius: 1.5,
              }}
            >
              <NotificationsNoneOutlined />
            </Avatar>
            <Box>
              <Typography fontWeight={600}>Alertas regionais</Typography>
              <Typography variant="body2" color="text.secondary" mt={1}>
                Avisos sobre ocorrências na região, preservando a identidade dos
                agricultores e a localização das propriedades.
              </Typography>
            </Box>
          </Box>
          <Divider />
          <Typography variant="body2" color="text.secondary" mt={2}>
            Os alertas automáticos ainda não estão ativos.
          </Typography>
        </Card>
      </Box>
      <Card sx={{ p: 3 }}>
        <Typography variant="h6" mb={2}>
          Ações rápidas
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "1fr 1fr",
              lg: "repeat(4, 1fr)",
            },
            gap: 1.5,
          }}
        >
          {quick.map((action) => (
            <Button
              key={action.to}
              component={Link}
              to={"/home/" + action.to}
              sx={{
                minHeight: 64,
                color: "text.primary",
                justifyContent: "flex-start",
                gap: 1.5,
                px: 2,
                fontWeight: 600,
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
                "&:hover": {
                  bgcolor: "action.hover",
                  borderColor: "primary.main",
                },
              }}
            >
              <action.icon sx={{ color: "primary.main", fontSize: 23 }} />
              <Typography variant="body2" fontWeight={500}>
                {action.label}
              </Typography>
            </Button>
          ))}
        </Box>
      </Card>
      {records?.avaliacao && !records.terrenos.length && (
        <Alert
          severity="info"
          action={
            <Button disabled={seeding} onClick={exemplo}>
              {seeding ? "Adicionando…" : "Adicionar exemplos"}
            </Button>
          }
        >
          Ambiente de avaliação: você pode começar com registros fictícios.
        </Alert>
      )}
    </Stack>
  );
}
