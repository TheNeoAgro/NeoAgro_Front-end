import { useEffect, useRef, useState } from "react";
import { Box, Typography, useTheme } from "@mui/material";

const format = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const time = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });
const date = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" });

export default function GraficoSensor({ dados, medida, label, unit = "" }) {
  const theme = useTheme();
  const container = useRef(null);
  const [width, setWidth] = useState(650);
  const [selected, setSelected] = useState(null);
  useEffect(() => {
    if (!container.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(180, entry.contentRect.width)));
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => setSelected(null), [dados, medida]);

  const points = dados?.pontos || [];
  const height = 255;
  const pad = { left: 48, right: 16, top: 25, bottom: 38 };
  const values = points.map(point => Number(point[medida]));
  const low = values.length ? Math.min(...values) : 0;
  const high = values.length ? Math.max(...values) : 40;
  const margin = Math.max(1, (high - low) * 0.2);
  const min = medida === "umidade" || medida.startsWith("chuva") || medida.startsWith("velocidade") ? Math.max(0, Math.floor(low - margin)) : Math.floor(low - margin);
  const max = medida === "umidade" ? Math.min(100, Math.ceil(high + margin)) : Math.ceil(high + margin);
  const requestedStart = new Date(dados?.inicio || Date.now()).getTime();
  const end = new Date(dados?.gerado_em || Date.now() + 1).getTime();
  const first = points.length ? new Date(points[0].recebido_em).getTime() : requestedStart;
  const start = points.length ? Math.max(requestedStart, first - Math.max(60000, (end - first) * .04)) : requestedStart;
  const x = point => pad.left + (new Date(point.recebido_em).getTime() - start) / Math.max(1, end - start) * (width - pad.left - pad.right);
  const y = point => pad.top + (max - Number(point[medida])) / Math.max(1, max - min) * (height - pad.top - pad.bottom);
  const color = medida === "temperatura" ? (theme.palette.mode === "dark" ? "#ffb48b" : "#b75d35") : (theme.palette.mode === "dark" ? "#81c9e4" : "#2b7892");
  const bucketMinutes = { 1: 1, 6: 3, 24: 15, 168: 120 }[dados?.horas] || 15;
  const gap = bucketMinutes * 60000 * 2.5;
  const path = points.map((point, i) => `${i === 0 || new Date(point.recebido_em) - new Date(points[i - 1].recebido_em) > gap ? "M" : "L"}${x(point)},${y(point)}`).join(" ");
  const ticks = width < 450 ? 2 : 4;
  const average = points.some(point => point.amostras > 1);
  const showDate = end - start > 48 * 3600000;

  function inspect(event) {
    if (!points.length) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const pointer = (event.clientX - bounds.left) * width / bounds.width;
    setSelected(points.reduce((best, point) => Math.abs(x(point) - pointer) < Math.abs(x(best) - pointer) ? point : best, points[0]));
  }

  return <Box ref={container}>
    <Box sx={{ position: "relative", minHeight: height }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ display: "block", width: "100%", height }}
        role="img" aria-label={`Histórico de ${(label || medida).toLowerCase()}. Os valores também estão disponíveis na tabela.`}
        onPointerMove={inspect} onPointerLeave={() => setSelected(null)}>
        {[0, 1, 2, 3, 4].map(i => {
          const lineY = pad.top + (height - pad.top - pad.bottom) * i / 4;
          return <g key={i}>
            <line x1={pad.left} x2={width - pad.right} y1={lineY} y2={lineY} stroke={theme.palette.divider} strokeDasharray="3 5" />
            <text x={pad.left - 10} y={lineY + 4} textAnchor="end" fill={theme.palette.text.secondary} fontSize="12">{format.format(max - (max - min) * i / 4)}</text>
          </g>;
        })}
        {Array.from({ length: ticks + 1 }, (_, i) => <text key={i} x={pad.left + (width - pad.left - pad.right) * i / ticks} y={height - 8}
          textAnchor={i === 0 ? "start" : i === ticks ? "end" : "middle"} fill={theme.palette.text.secondary} fontSize="12">
          {(showDate ? date : time).format(new Date(start + (end - start) * i / ticks))}
        </text>)}
        <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
        {points.map((point, i) => <circle key={i} cx={x(point)} cy={y(point)} r={points.length > 40 ? 2.5 : 4.5} fill={color} stroke={theme.palette.background.paper} strokeWidth="2" />)}
        {selected && <line x1={x(selected)} x2={x(selected)} y1={pad.top} y2={height - pad.bottom} stroke={theme.palette.text.secondary} strokeDasharray="4 4" />}
      </svg>
      {!points.length && <Box sx={{ position: "absolute", inset: "12px 20px 40px 45px", bgcolor: "background.paper", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", p: 1 }}>
        <Typography variant="body1" fontWeight={500}>Nenhuma leitura neste período</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, maxWidth: 350 }}>Selecione um período maior ou aguarde o próximo envio da estação.</Typography>
      </Box>}
      {selected && <Box sx={{ position: "absolute", top: 2, right: 10, maxWidth: "calc(100% - 60px)", overflowWrap: "anywhere", bgcolor: "background.paper", border: 1, borderColor: "divider", borderRadius: 1, px: 1.5, py: 1, pointerEvents: "none" }}>
        <Typography fontWeight={600}>{format.format(selected[medida])} {unit}</Typography>
        <Typography variant="caption" color="text.secondary">{date.format(new Date(selected.recebido_em))} · {time.format(new Date(selected.recebido_em))} · {selected.amostras} leitura(s)</Typography>
      </Box>}
    </Box>
    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
      {average ? medida === "chuva_intervalo_mm" ? "Os pontos mostram a soma da chuva por intervalo; o CSV traz cada leitura." : "Os pontos mostram médias por intervalo; o resumo e o CSV consideram todas as leituras." : points.length === 1 ? "Uma leitura recebida. A curva se forma com os próximos envios." : "Lacunas indicam ausência de envios. O eixo começa na primeira leitura disponível."}
    </Typography>
  </Box>;
}
