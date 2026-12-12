import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert, Box, Button, Card, Chip, CircularProgress, Divider, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow,
  ToggleButton, ToggleButtonGroup, Typography,
} from "@mui/material";
import { DeviceThermostatOutlined, WaterDropOutlined, SensorsOutlined, RefreshOutlined, FileDownloadOutlined, AirOutlined } from "@mui/icons-material";
import GraficoSensor from "../components/GraficoSensor";
import { consultarSensores, exportarSensores } from "../services/sensoresIot";

const numeric = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dateTime = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" });
const number = (value, unit = "") => value == null ? "—" : `${numeric.format(value)}${unit ? " " + unit : ""}`;
const periods = [[1, "1h"], [6, "6h"], [24, "24h"], [168, "7 dias"]];
const fieldsByType = {
  AMBIENTE: [{ field: "temperatura", title: "Temperatura", unit: "°C", Icon: DeviceThermostatOutlined, color: "#b75d35" }, { field: "umidade", title: "Umidade relativa", buttonLabel: "Umidade", unit: "%", Icon: WaterDropOutlined, color: "#2b7892" }],
  PLUVIOMETRO: [{ field: "chuva_intervalo_mm", title: "Chuva no intervalo", unit: "mm", Icon: WaterDropOutlined, color: "#2b7892" }, { field: "chuva_total_mm", title: "Chuva acumulada", unit: "mm", Icon: WaterDropOutlined, color: "#496b97" }],
  VENTO: [{ field: "velocidade_vento_ms", title: "Velocidade do vento", unit: "m/s", Icon: AirOutlined, color: "#647c73" }],
};

export default function SensoresIot({ sensorId = null, sensorType = "AMBIENTE", displayName = null }) {
  const fields = fieldsByType[sensorType] || fieldsByType.AMBIENTE;
  const [dados, setDados] = useState(null);
  const [horas, setHoras] = useState(24);
  const [pagina, setPagina] = useState(0);
  const [medida, setMedida] = useState(fields[0].field);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exportError, setExportError] = useState("");
  const [unlinked, setUnlinked] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [now, setNow] = useState(Date.now());
  const controller = useRef(null);
  const clockOffset = useRef(0);
  const mounted = useRef(true);

  const carregar = useCallback(async () => {
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    setLoading(true);
    const timeout = setTimeout(() => request.abort(), 12000);
    try {
      const response = await consultarSensores(horas, pagina, request.signal, sensorId);
      if (!mounted.current || controller.current !== request) return;
      clockOffset.current = new Date(response.gerado_em).getTime() - Date.now();
      setDados(response);
      setNow(Date.now());
      setError("");
      setUnlinked(false);
    } catch (failure) {
      if (!mounted.current || controller.current !== request) return;
      if ([401, 403, 404].includes(failure.status)) setDados(null);
      setUnlinked(failure.status === 404);
      setError(failure.name === "AbortError" ? "A consulta demorou mais que o esperado. Tente atualizar novamente." : failure.message);
    } finally {
      clearTimeout(timeout);
      if (mounted.current && controller.current === request) {
        controller.current = null;
        setLoading(false);
      }
    }
  }, [horas, pagina, sensorId]);

  useEffect(() => {
    mounted.current = true;
    carregar();
    const poll = setInterval(() => { if (!document.hidden && !controller.current) carregar(); }, 10000);
    const visible = () => { if (!document.hidden) carregar(); };
    document.addEventListener("visibilitychange", visible);
    return () => {
      mounted.current = false;
      controller.current?.abort();
      controller.current = null;
      clearInterval(poll);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [carregar]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  async function exportar() {
    setExporting(true);
    setExportError("");
    try {
      const blob = await exportarSensores(dados.horas, sensorId);
      if (!mounted.current) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `neoagro-sensores-${dados.horas}h.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (failure) {
      if (mounted.current) setExportError(failure.message || "Não foi possível exportar as leituras.");
    } finally {
      if (mounted.current) setExporting(false);
    }
  }

  const ultima = dados?.ultima;
  const age = ultima ? Math.max(0, Math.floor((now + clockOffset.current - new Date(ultima.recebido_em).getTime()) / 1000)) : null;
  const fresh = age != null && age <= 60;
  const contact = age == null ? "Nenhum envio" : age < 5 ? "Agora mesmo" : age < 60 ? `Há ${age} s` : age < 3600 ? `Há ${Math.floor(age / 60)} min` : age < 86400 ? `Há ${Math.floor(age / 3600)} h` : `Há ${Math.floor(age / 86400)} dia(s)`;
  const samePeriod = dados?.horas === horas;
  const resumo = samePeriod ? dados?.resumo[medida] : null;
  const selectedField = fields.find(field => field.field === medida) || fields[0];
  const unit = selectedField.unit;
  const rows = samePeriod ? dados.registros : [];

  return <Stack spacing={3} sx={{ width: "100%", minWidth: 0 }}>
    <Stack direction={{ xs: "column", sm: "row" }} alignItems={{ sm: "center" }} justifyContent="space-between" gap={2}>
      <Box><Typography variant="h6" component="h2">Leituras do dispositivo</Typography><Typography color="text.secondary" sx={{ mt: .5 }}>{sensorType === "PLUVIOMETRO" ? "Chuva no intervalo e acumulada." : sensorType === "VENTO" ? "Velocidade do vento em m/s." : "Temperatura e umidade do ar da sua estação."}</Typography></Box>
      <Button variant="outlined" startIcon={loading ? <CircularProgress size={17} /> : <RefreshOutlined />} onClick={carregar} disabled={loading}>Atualizar</Button>
    </Stack>

    {error && <Alert severity={unlinked ? "info" : "warning"}>{error}{dados && !unlinked && " Os últimos valores consultados foram mantidos."}</Alert>}
    {exportError && <Alert severity="error" onClose={() => setExportError("")}>{exportError}</Alert>}
    {loading && !dados && !error && <Box role="status" sx={{ textAlign: "center", py: 5 }}><CircularProgress size={30} /><Typography sx={{ mt: 2 }}>Consultando a estação…</Typography></Box>}

    {(!unlinked && (dados || !loading)) && <>
      <Card variant="outlined">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "1fr 1fr 1fr" } }}>
          {fields.map(({ field, title, unit, Icon, color }, i) => <Box key={field} sx={{ minWidth: 0, p: { xs: 2, md: 3 }, borderRight: { xs: 0, sm: i === 0 && fields.length > 1 ? 1 : 0, lg: 1 }, borderBottom: { xs: i < fields.length - 1 ? 1 : 0, sm: 0 }, borderColor: "divider" }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}><Typography variant="body2" color="text.secondary">{title}</Typography><Icon sx={{ color }} /></Stack>
              <Typography component="p" sx={{ fontSize: { xs: 36, sm: 48 }, lineHeight: 1.3, fontWeight: 400, fontVariantNumeric: "tabular-nums", my: 1.5 }}>{number(ultima?.[field])}<Box component="span" sx={{ fontSize: 22, ml: 1, color: "text.secondary" }}>{unit}</Box></Typography>
              <Typography variant="caption" color="text.secondary">Última leitura recebida</Typography>
            </Box>)}
          <Box sx={{ p: { xs: 2, md: 3 }, gridColumn: { xs: "1 / -1", lg: "auto" }, borderTop: { xs: 1, lg: 0 }, borderColor: "divider" }}>
            <Stack direction="row" gap={1} alignItems="center"><SensorsOutlined color="primary" /><Typography fontWeight={600}>{displayName || dados?.estacao || "Estação de sensores"}</Typography></Stack>
            <Chip size="small" variant="outlined" sx={{ mt: 1.5 }} color={error ? "default" : fresh ? "success" : ultima ? "warning" : "default"}
              label={error ? "Sem conexão com a estação" : fresh ? "Recebendo leituras" : ultima ? "Sem envio recente" : "Aguardando primeiro envio"} />
            <Typography variant="body2" sx={{ mt: 2, fontWeight: 500 }}>{contact}</Typography>
            <Typography variant="caption" color="text.secondary">{ultima ? dateTime.format(new Date(ultima.recebido_em)) : "O sensor ainda não enviou uma leitura."}</Typography>
          </Box>
        </Box>
      </Card>

      <Card variant="outlined" sx={{ p: { xs: 2, md: 3 } }}>
        <Stack direction={{ xs: "column", sm: "row" }} gap={2} alignItems={{ sm: "center" }} justifyContent="space-between">
          <Box><Typography variant="h6" component="h2">Histórico do ambiente</Typography><Typography variant="body2" color="text.secondary">Compare as variações ao longo do período.</Typography></Box>
          <ToggleButtonGroup exclusive size="small" value={horas} aria-label="Período do histórico" sx={{ maxWidth: "100%", overflowX: "auto" }} onChange={(_, next) => { if (next != null) { setHoras(next); setPagina(0); } }}>
            {periods.map(([value, label]) => <ToggleButton key={value} value={value} sx={{ px: 2 }}>{label}</ToggleButton>)}
          </ToggleButtonGroup>
        </Stack>
        <Divider sx={{ my: 2 }} />
        <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} sx={{ mb: 1 }}>
          <ToggleButtonGroup exclusive size="small" value={medida} aria-label="Medida do gráfico" sx={{ maxWidth: "100%", overflowX: "auto" }} onChange={(_, next) => { if (next) setMedida(next); }}>
            {fields.map(field => <ToggleButton key={field.field} value={field.field}>{field.buttonLabel || field.title}</ToggleButton>)}
          </ToggleButtonGroup>
          <Typography variant="body2" color="text.secondary">{samePeriod ? dados.resumo.total.toLocaleString("pt-BR") : "—"} leitura(s) no período</Typography>
        </Stack>
        <GraficoSensor dados={samePeriod ? dados : null} medida={medida} label={selectedField.title} unit={unit} />
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" }, borderTop: 1, borderColor: "divider", mt: 2, pt: 2, gap: 2 }}>
          {[["minima", "Mínima"], ["media", "Média"], ["maxima", "Máxima"]].map(([key, label]) => <Box key={key}><Typography variant="body2" color="text.secondary">{label}</Typography><Typography sx={{ fontSize: { xs: 18, sm: 23 }, mt: .5, fontVariantNumeric: "tabular-nums" }}>{number(resumo?.[key], unit)}</Typography></Box>)}
        </Box>
      </Card>

      <Card variant="outlined">
        <Stack direction={{ xs: "column", sm: "row" }} alignItems={{ sm: "center" }} justifyContent="space-between" gap={2} sx={{ p: { xs: 2, md: 3 } }}>
          <Box><Typography variant="h6" component="h2">Leituras recebidas</Typography><Typography variant="body2" color="text.secondary">Horários exibidos no fuso do seu dispositivo.</Typography></Box>
          <Button variant="outlined" startIcon={<FileDownloadOutlined />} disabled={!samePeriod || !dados?.resumo.total || exporting} onClick={exportar}>{exporting ? "Exportando…" : "Exportar CSV"}</Button>
        </Stack>
        <TableContainer><Table size="small" aria-label="Leituras dos sensores"><TableHead><TableRow>
          {["Registro", "Recebido em", ...fields.map(field => field.title)].map(label => <TableCell key={label} sx={{ whiteSpace: "nowrap" }}>{label}</TableCell>)}
        </TableRow></TableHead><TableBody>
          {rows.map(row => <TableRow key={row.id} hover><TableCell>#{row.id}</TableCell><TableCell sx={{ whiteSpace: "nowrap" }}><time dateTime={row.recebido_em}>{dateTime.format(new Date(row.recebido_em))}</time></TableCell>{fields.map(field=><TableCell key={field.field}>{number(row[field.field],field.unit)}</TableCell>)}</TableRow>)}
          {!rows.length && <TableRow><TableCell colSpan={2+fields.length} align="center" sx={{ py: 4 }}>{loading ? "Carregando registros…" : "Nenhuma leitura encontrada neste período."}</TableCell></TableRow>}
        </TableBody></Table></TableContainer>
        <TablePagination component="div" count={samePeriod ? dados.resumo.total : 0} page={samePeriod ? dados.pagina : 0} rowsPerPage={8} rowsPerPageOptions={[8]} sx={{ "& .MuiTablePagination-toolbar": { flexWrap: "wrap", justifyContent: "flex-end" }, "& .MuiTablePagination-spacer": { display: { xs: "none", sm: "block" } } }}
          onPageChange={(_, next) => setPagina(next)} labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
          getItemAriaLabel={type => type === "next" ? "Próxima página" : "Página anterior"} />
      </Card>
      <Typography variant="caption" color="text.secondary" role="status">{dados ? `Última consulta: ${dateTime.format(new Date(dados.gerado_em))}. ` : ""}Atualização automática a cada 10 segundos. Sem novo envio por 60 segundos, a leitura é sinalizada como antiga.</Typography>
    </>}
  </Stack>;
}
