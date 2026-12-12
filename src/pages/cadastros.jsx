import { Chip } from "@mui/material";
export const numero = (value) =>
  value == null
    ? "—"
    : Number(value).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
export const data = (value) =>
  value ? value.slice(0, 10).split("-").reverse().join("/") : "—";
const terrenoSource = {
  key: "terrenos",
  url: "/api/terrenos",
  required: true,
  route: "cadterreno",
  label: "um terreno",
};
const cultivoSource = {
  key: "plantacoes",
  url: "/api/plantacoes",
  required: true,
  route: "cultivos",
  label: "um cultivo",
};
const terrenoField = {
  field: "terreno",
  label: "Terreno",
  type: "relation",
  source: "terrenos",
  optionLabel: (row) => row.apelido || `Terreno ${row.id}`,
  required: true,
  fullWidth: true,
};
const cultivoField = {
  field: "plantacao",
  label: "Cultivo",
  type: "relation",
  source: "plantacoes",
  optionLabel: (row) =>
    `${row.tipoCultivo} · ${row.terreno?.apelido || "Terreno " + row.terreno?.id} · ${data(row.dataPlantio)}`,
  optionGroup: (row) => row.terreno?.id,
  dependsOn: "terreno",
  required: true,
  fullWidth: true,
};
const terrenoColumn = {
  field: "terreno",
  headerName: "Terreno",
  renderCell: (value) => value?.apelido || "—",
};
const cultivoColumn = {
  field: "plantacao",
  headerName: "Cultivo",
  renderCell: (value) => value?.tipoCultivo || "—",
};
const validade = { field: "validade", label: "Validade", type: "date" };
const nome = {
  field: "nome",
  label: "Nome",
  type: "text",
  required: true,
  fullWidth: true,
};
const dateColumn = (field, label) => ({
  field,
  headerName: label,
  renderCell: data,
});
export const terrenos = {
  title: "Terrenos",
  singular: "terreno",
  createLabel: "Novo terreno",
  description: "O ponto de partida para acompanhar sua propriedade.",
  url: "/api/terrenos",
  geolocation: true,
  fields: [
    {
      field: "apelido",
      label: "Nome do terreno",
      required: true,
      fullWidth: true,
    },
    { field: "municipio", label: "Município" },
    { field: "uf", label: "UF", maxLength: 2 },
    {
      field: "areaTotal",
      label: "Área total (m²)",
      type: "number",
      required: true,
      min: 0.01,
      fullWidth: true,
    },
    {
      field: "latitude",
      label: "Latitude",
      type: "number",
      required: true,
      min: -90,
      max: 90,
      step: 0.000001,
    },
    {
      field: "longitude",
      label: "Longitude",
      type: "number",
      required: true,
      min: -180,
      max: 180,
      step: 0.000001,
    },
    { field: "registroCartorio", label: "Registro de cartório" },
    { field: "certidaoNegativa", label: "Certidão negativa" },
  ],
  columns: [
    { field: "apelido", headerName: "Terreno" },
    {
      field: "municipio",
      headerName: "Localização",
      renderCell: (v, row) =>
        [v, row.uf].filter(Boolean).join(" / ") || "Não informado",
    },
    {
      field: "areaTotal",
      headerName: "Área (ha)",
      renderCell: (v) => numero(v / 10000),
    },
    {
      field: "latitude",
      headerName: "Coordenadas",
      renderCell: (v, row) =>
        `${Number(v).toFixed(4)}, ${Number(row.longitude).toFixed(4)}`,
    },
  ],
};
export const sementes = {
  title: "Sementes",
  singular: "semente",
  tableTitle: "Sementes cadastradas",
  createLabel: "Nova semente",
  description: "Variedades e informações para começar cada plantio.",
  url: "/api/sementes",
  fields: [
    nome,
    { field: "variedades", label: "Variedade" },
    { field: "numeroRenasem", label: "RENASEM" },
    validade,
  ],
  columns: [
    { field: "nome", headerName: "Semente" },
    { field: "variedades", headerName: "Variedade" },
    { field: "numeroRenasem", headerName: "RENASEM" },
    dateColumn("validade", "Validade"),
  ],
};
export const fertilizantes = {
  title: "Fertilizantes",
  singular: "fertilizante",
  createLabel: "Novo fertilizante",
  description: "Organize os produtos utilizados no manejo nutricional.",
  url: "/api/fertilizantes",
  fields: [
    nome,
    { field: "composicao", label: "Composição" },
    { field: "numeroRegistro", label: "Número de registro" },
    {
      field: "dosagemRecomendada",
      label: "Dosagem informada pelo fabricante",
      fullWidth: true,
    },
    validade,
  ],
  columns: [
    { field: "nome", headerName: "Produto" },
    { field: "composicao", headerName: "Composição" },
    { field: "numeroRegistro", headerName: "Registro" },
    dateColumn("validade", "Validade"),
  ],
};
export const agrotoxicos = {
  title: "Agrotóxicos",
  singular: "agrotóxico",
  createLabel: "Novo agrotóxico",
  description: "Mantenha o cadastro dos produtos e sua rastreabilidade.",
  url: "/api/agrotoxicos",
  fields: [
    {
      field: "nomeComercial",
      label: "Nome comercial",
      required: true,
      fullWidth: true,
    },
    { field: "numeroRegistro", label: "Número de registro" },
    { field: "pragaAlvo", label: "Praga ou doença alvo" },
    { field: "nomeTecnico", label: "Nome do técnico (opcional)" },
    validade,
  ],
  columns: [
    { field: "nomeComercial", headerName: "Produto" },
    { field: "numeroRegistro", headerName: "Registro" },
    { field: "pragaAlvo", headerName: "Praga / doença alvo" },
    dateColumn("validade", "Validade"),
  ],
};
export const cultivos = {
  title: "Cultivos",
  singular: "cultivo",
  createLabel: "Novo cultivo",
  description: "Cada ciclo tem uma história. Comece a registrar a sua.",
  url: "/api/plantacoes",
  sources: [
    terrenoSource,
    {
      key: "sementes",
      url: "/api/sementes",
      required: true,
      route: "sementes",
      label: "uma semente",
    },
  ],
  fields: [
    terrenoField,
    {
      field: "semente",
      label: "Semente",
      type: "relation",
      source: "sementes",
      optionLabel: (row) =>
        [row.nome, row.variedades].filter(Boolean).join(" · "),
      required: true,
      fullWidth: true,
    },
    { field: "tipoCultivo", label: "Cultura", required: true },
    {
      field: "areaPlantada",
      label: "Área plantada (m²)",
      type: "number",
      min: 0.01,
      required: true,
    },
    {
      field: "dataPlantio",
      label: "Data do plantio",
      type: "date",
      required: true,
    },
    { field: "metodoCultivo", label: "Método de cultivo" },
    {
      field: "rendimentoEsperado",
      label: "Rendimento esperado (kg)",
      type: "number",
      min: 0,
    },
    { field: "insumoUtilizado", label: "Insumos adicionais" },
  ],
  columns: [
    {
      field: "tipoCultivo",
      headerName: "Cultura",
      renderCell: (v) => (
        <Chip size="small" label={v} variant="outlined" color="primary" />
      ),
    },
    terrenoColumn,
    {
      field: "semente",
      headerName: "Semente",
      renderCell: (v) => v?.nome || "—",
    },
    {
      field: "areaPlantada",
      headerName: "Área (ha)",
      renderCell: (v) => numero(v / 10000),
    },
    dateColumn("dataPlantio", "Plantio"),
  ],
};
export const colheitas = {
  title: "Colheitas",
  singular: "colheita",
  tableTitle: "Colheitas registradas",
  createLabel: "Registrar colheita",
  description: "Acompanhe o resultado de cada ciclo produtivo.",
  url: "/api/colheitas",
  sources: [terrenoSource, cultivoSource],
  fields: [
    terrenoField,
    cultivoField,
    {
      field: "dataColheita",
      label: "Data da colheita",
      type: "date",
      required: true,
    },
    {
      field: "quantidadeTotalColhida",
      label: "Quantidade colhida (kg)",
      type: "number",
      min: 0.01,
      required: true,
    },
    {
      field: "umidadeGrao",
      label: "Umidade dos grãos (%)",
      type: "number",
      min: 0,
      max: 100,
    },
  ],
  columns: [
    cultivoColumn,
    terrenoColumn,
    dateColumn("dataColheita", "Colheita"),
    {
      field: "quantidadeTotalColhida",
      headerName: "Quantidade (kg)",
      renderCell: numero,
    },
    { field: "umidadeGrao", headerName: "Umidade (%)", renderCell: numero },
  ],
};
export const analises = {
  title: "Análises de solo",
  singular: "análise de solo",
  tableTitle: "Histórico de análises",
  createLabel: "Nova análise",
  description: "Acompanhe a evolução do solo em cada terreno.",
  url: "/api/analises-solo",
  sources: [terrenoSource],
  fields: [
    terrenoField,
    {
      field: "dataAnalise",
      label: "Data da análise",
      type: "date",
      required: true,
    },
    { field: "ph", label: "pH", type: "number", min: 0, max: 14 },
    {
      field: "umidade",
      label: "Umidade (%)",
      type: "number",
      min: 0,
      max: 100,
    },
    { field: "textura", label: "Textura do solo" },
    {
      field: "nutrientes",
      label: "Nutrientes e unidades do laudo",
      type: "textarea",
      fullWidth: true,
    },
    { field: "contaminantes", label: "Contaminantes", fullWidth: true },
  ],
  columns: [
    terrenoColumn,
    dateColumn("dataAnalise", "Data"),
    { field: "ph", headerName: "pH", renderCell: numero },
    { field: "textura", headerName: "Textura" },
    { field: "umidade", headerName: "Umidade (%)", renderCell: numero },
  ],
};
function aplicacao(agrotoxico) {
  const field = agrotoxico ? "agrotoxico" : "fertilizante";
  const plural = field + "s";
  return {
    title: agrotoxico
      ? "Aplicações de agrotóxicos"
      : "Aplicações de fertilizantes",
    singular: "aplicação",
    tableTitle: "Aplicações registradas",
    createLabel: "Registrar aplicação",
    description: "Terreno, cultivo e aplicação: tudo no mesmo histórico.",
    url: "/api/aplicacoes-" + field,
    sources: [
      terrenoSource,
      cultivoSource,
      {
        key: plural,
        url: "/api/" + plural,
        required: true,
        route: plural,
        label: "um " + (agrotoxico ? "agrotóxico" : "fertilizante"),
      },
    ],
    fields: [
      terrenoField,
      cultivoField,
      {
        field,
        label: "Produto",
        type: "relation",
        source: plural,
        optionLabel: (row) => row.nomeComercial || row.nome,
        required: true,
        fullWidth: true,
      },
      {
        field: "areaAplicacao",
        label: "Área aplicada (m²)",
        type: "number",
        min: 0.01,
        required: true,
      },
      {
        field: "quantidadeUtilizada",
        label: "Quantidade utilizada",
        type: "number",
        min: 0.001,
        required: true,
      },
      {
        field: "unidade",
        label: "Unidade",
        type: "select",
        required: true,
        options: ["kg", "g", "L", "mL"].map((value) => ({
          value,
          label: value,
        })),
      },
      {
        field: "dataHoraAplicacao",
        label: "Data e hora",
        type: "datetime",
        required: true,
      },
      {
        field: "finalidade",
        label: "Finalidade da aplicação",
        type: "select",
        required: true,
        fullWidth: true,
        options: [
          { value: "PREVENCAO", label: "Prevenção" },
          { value: "SUSPEITA", label: "Suspeita de praga ou doença" },
          { value: "OCORRENCIA", label: "Ocorrência identificada" },
          { value: "NUTRICAO", label: "Nutrição do cultivo" },
        ],
      },
      {
        field: "ocorrencia",
        label: "Praga ou doença observada",
        fullWidth: true,
        required: true,
        visible: (form) => ["SUSPEITA", "OCORRENCIA"].includes(form.finalidade),
      },
      {
        field: "motivoAplicacao",
        label: "Motivo e observações",
        type: "textarea",
        fullWidth: true,
      },
      {
        field: "condicoesAmbientais",
        label: "Condições ambientais",
        fullWidth: true,
      },
    ],
    columns: [
      cultivoColumn,
      terrenoColumn,
      {
        field,
        headerName: "Produto",
        renderCell: (v) => v?.nomeComercial || v?.nome || "—",
      },
      {
        field: "quantidadeUtilizada",
        headerName: "Quantidade",
        renderCell: (v, row) => `${numero(v)} ${row.unidade || ""}`,
      },
      dateColumn("dataHoraAplicacao", "Data"),
    ],
  };
}
export const aplicacoesFertilizante = aplicacao(false);
export const aplicacoesAgrotoxico = aplicacao(true);
