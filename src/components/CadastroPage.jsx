import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import DataTableContainer from "./DataTableContainer";
import EditModal from "./EditModal";
import { apiFetch } from "../services/api";
import {
  TerrainOutlined,
  GrainOutlined,
  GrassOutlined,
  SpaOutlined,
  ScienceOutlined,
  AgricultureOutlined,
  BiotechOutlined,
  WaterDropOutlined,
  AddOutlined,
} from "@mui/icons-material";
const formIcons = {
  "/api/terrenos": TerrainOutlined,
  "/api/sementes": GrainOutlined,
  "/api/plantacoes": GrassOutlined,
  "/api/fertilizantes": SpaOutlined,
  "/api/agrotoxicos": ScienceOutlined,
  "/api/colheitas": AgricultureOutlined,
  "/api/analises-solo": BiotechOutlined,
  "/api/aplicacoes-fertilizante": WaterDropOutlined,
  "/api/aplicacoes-agrotoxico": WaterDropOutlined,
};
export default function CadastroPage({
  config,
  readOnly = false,
  allowCreate = true,
  allowDelete = true,
  shared = false,
}) {
  const [search, setSearch] = useState("");
  const [terreno, setTerreno] = useState("");
  const [item, setItem] = useState(null);
  const [creating, setCreating] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [notice, setNotice] = useState(false);
  const [options, setOptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all(
      (config.sources || []).map(async (source) => [
        source.key,
        await apiFetch(source.url),
      ]),
    )
      .then((results) => {
        if (active) setOptions(Object.fromEntries(results));
      })
      .catch((error) => {
        if (active) setError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [config]);
  const fields = useMemo(
    () =>
      config.fields.map((field) =>
        field.source
          ? {
              ...field,
              options: (options[field.source] || []).map((row) => ({
                value: row.id,
                label: field.optionLabel(row),
                group: field.optionGroup?.(row),
              })),
            }
          : field,
      ),
    [config, options],
  );
  const missing = (config.sources || []).find(
    (source) => source.required && !options[source.key]?.length,
  );
  const terrenos = options.terrenos || [];
  const normalize = (value) =>
    String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const filter = (row) =>
    (!terreno ||
      String(row.terreno?.id || row.plantacao?.terreno?.id) === terreno) &&
    normalize(JSON.stringify(row)).includes(normalize(search));
  const saved = () => {
    setRefresh((value) => value + 1);
    setNotice(true);
  };
  const singular =
    config.singular.charAt(0).toUpperCase() + config.singular.slice(1);
  return (
    <Stack spacing={3}>
      {error && <Alert severity="error">{error}</Alert>}
      {!readOnly && !loading && missing && (
        <Alert
          severity="info"
          action={
            !shared && (
              <Button
                component={Link}
                to={"/home/" + missing.route}
                size="small"
              >
                Cadastrar
              </Button>
            )
          }
        >
          Cadastre {missing.label} antes de adicionar {config.singular}.
        </Alert>
      )}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        alignItems={{ sm: "center" }}
        justifyContent="space-between"
      >
        <Typography variant="h6">{config.title}</Typography>
        {!readOnly && allowCreate && (
          <Button
            variant="contained"
            startIcon={<AddOutlined />}
            onClick={() => setCreating(true)}
            disabled={loading || !!missing || !!error}
          >
            {config.createLabel || "Novo registro"}
          </Button>
        )}
      </Stack>
      {readOnly && <Alert severity="info">Acesso somente para consulta.</Alert>}
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField
          label={"Buscar " + config.title.toLowerCase()}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          sx={{ maxWidth: { sm: 360 } }}
        />
        {terrenos.length > 0 && (
          <TextField
            select
            label="Filtrar por terreno"
            value={terreno}
            onChange={(event) => setTerreno(event.target.value)}
            sx={{ maxWidth: { sm: 260 } }}
          >
            <MenuItem value="">
              {shared
                ? "Todos os terrenos compartilhados"
                : "Todos os meus terrenos"}
            </MenuItem>
            {terrenos.map((row) => (
              <MenuItem key={row.id} value={String(row.id)}>
                {row.apelido || "Terreno " + row.id}
              </MenuItem>
            ))}
          </TextField>
        )}
      </Stack>
      <DataTableContainer
        url={config.url}
        title={config.tableTitle || config.title + " cadastrados"}
        columns={config.columns}
        showActions={!readOnly}
        allowDelete={allowDelete}
        onEdit={setItem}
        refreshKey={refresh}
        filter={filter}
      />
      {!readOnly && (
        <EditModal
          open={creating || !!item}
          item={item}
          icon={formIcons[config.originalUrl || config.url]}
          url={config.url}
          fields={fields}
          geolocation={config.geolocation}
          title={item ? "Editar " + singular : "Cadastro de " + singular}
          submitLabel={"Cadastrar " + singular}
          disabled={loading || !!missing || !!error}
          onClose={() => {
            setItem(null);
            setCreating(false);
          }}
          onSaved={saved}
        />
      )}
      <Snackbar
        open={notice}
        autoHideDuration={4000}
        onClose={() => setNotice(false)}
      >
        <Alert severity="success" variant="filled">
          Registro salvo com sucesso.
        </Alert>
      </Snackbar>
    </Stack>
  );
}
