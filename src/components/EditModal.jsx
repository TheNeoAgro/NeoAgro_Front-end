import { useEffect, useId, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  MyLocationOutlined,
  CleaningServices,
  Terrain,
  Agriculture,
  CloseOutlined,
} from "@mui/icons-material";
import { apiFetch } from "../services/api";
export default function EditModal({
  open,
  item,
  url,
  fields = [],
  title = "Editar registro",
  onClose,
  onSaved,
  geolocation = false,
  inline = false,
  description,
  submitLabel = "Salvar registro",
  disabled = false,
  icon: FormIcon,
}) {
  const formId = useId();
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const initialValues = useMemo(() => {
    const values = {};
    fields.forEach((field) => {
      values[field.field] =
        field.type === "relation"
          ? (item?.[field.field]?.id ?? "")
          : (item?.[field.field] ?? field.defaultValue ?? "");
    });
    return values;
  }, [item, fields]);
  useEffect(() => {
    if (!open) return;
    setForm(initialValues);
    setError("");
  }, [open, initialValues]);
  async function salvar(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const body = {};
      fields.forEach((field) => {
        const value = form[field.field];
        body[field.field] =
          value === "" || value === undefined
            ? null
            : field.type === "relation"
              ? { id: Number(value) }
              : field.type === "number"
                ? Number(value)
                : value;
      });
      const saved = await apiFetch(item?.id ? `${url}/${item.id}` : url, {
        method: item?.id ? "PUT" : "POST",
        body: JSON.stringify(body),
      });
      onSaved?.(saved);
      if (inline) setForm(initialValues);
      else onClose?.();
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }
  function localizar() {
    if (!navigator.geolocation) {
      setError(
        "Seu navegador não oferece geolocalização. Informe as coordenadas manualmente.",
      );
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((previous) => ({
          ...previous,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6),
        }));
        setLocating(false);
      },
      () => {
        setError(
          "Não foi possível obter a localização. Autorize o acesso ou informe as coordenadas.",
        );
        setLocating(false);
      },
      { timeout: 15000 },
    );
  }
  const content = (
    <>
      {inline ? (
        <Box
          sx={{
            bgcolor: "#238442",
            color: "#fff",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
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
          {FormIcon ? (
            <FormIcon sx={{ fontSize: 28 }} />
          ) : geolocation ? (
            <Terrain sx={{ fontSize: 32 }} />
          ) : (
            <Agriculture sx={{ fontSize: 32 }} />
          )}
        </Box>
      ) : (
        <DialogTitle
          id={formId + "-title"}
          sx={{
            px: { xs: 2, sm: 3 },
            py: 2,
            bgcolor: "#238442",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          {FormIcon && <FormIcon />}
          <Box component="span" sx={{ flex: 1 }}>
            {title}
          </Box>
          <IconButton
            aria-label="Fechar formulário"
            onClick={onClose}
            disabled={saving || locating}
            sx={{ color: "inherit" }}
          >
            <CloseOutlined />
          </IconButton>
        </DialogTitle>
      )}
      <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 3, "&&": { pt: 3 } }}>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2.5,
            }}
          >
            {fields
              .filter((field) => !field.visible || field.visible(form))
              .map((field) => {
                const select =
                  field.type === "select" || field.type === "relation";
                return (
                  <Box
                    key={field.field}
                    sx={{
                      gridColumn: field.fullWidth ? "1 / -1" : undefined,
                      minWidth: 0,
                    }}
                  >
                    {inline && (
                      <Typography
                        component="label"
                        htmlFor={formId + field.field}
                        sx={{ display: "block", mb: 0.5 }}
                      >
                        {field.label}
                        {field.required ? " *" : ""}
                      </Typography>
                    )}
                    <TextField
                      id={formId + field.field}
                      label={inline ? undefined : field.label}
                      disabled={disabled || saving}
                      required={field.required}
                      select={select}
                      type={
                        select
                          ? "text"
                          : field.type === "number"
                            ? "number"
                            : field.type === "date"
                              ? "date"
                              : field.type === "datetime"
                                ? "datetime-local"
                                : "text"
                      }
                      value={form[field.field] ?? ""}
                      onChange={(event) => {
                        const value = event.target.value;
                        setForm((previous) => {
                          const next = { ...previous, [field.field]: value };
                          fields
                            .filter((child) => child.dependsOn === field.field)
                            .forEach((child) => {
                              next[child.field] = "";
                            });
                          return next;
                        });
                      }}
                      multiline={field.type === "textarea"}
                      minRows={field.type === "textarea" ? 3 : undefined}
                      helperText={field.helperText}
                      slotProps={{
                        inputLabel: ["date", "datetime"].includes(field.type)
                          ? { shrink: true }
                          : undefined,
                        htmlInput: {
                          min: field.min,
                          max: field.max,
                          step:
                            field.step ||
                            (field.type === "number" ? "any" : undefined),
                          maxLength: field.maxLength || 255,
                        },
                      }}
                    >
                      {select
                        ? [
                            <MenuItem key="blank" value="">
                              <em>Selecione</em>
                            </MenuItem>,
                            ...(field.options || [])
                              .filter(
                                (option) =>
                                  !field.dependsOn ||
                                  String(option.group) ===
                                    String(form[field.dependsOn]),
                              )
                              .map((option) => (
                                <MenuItem
                                  key={option.value}
                                  value={option.value}
                                >
                                  {option.label}
                                </MenuItem>
                              )),
                          ]
                        : undefined}
                    </TextField>
                  </Box>
                );
              })}
          </Box>
          {geolocation && (
            <Button
              onClick={localizar}
              disabled={locating || disabled || saving}
              startIcon={<MyLocationOutlined />}
              sx={{
                alignSelf: "center",
                color: "primary.main",
                textTransform: "none",
              }}
            >
              {locating
                ? "Obtendo localização…"
                : "Usar minha localização atual"}
            </Button>
          )}
        </Stack>
      </DialogContent>
      <DialogActions
        sx={{
          px: { xs: 2, sm: 3 },
          py: 2,
          pb: "max(16px, env(safe-area-inset-bottom))",
          gap: 1,
          flexWrap: "wrap",
          borderTop: inline ? 0 : "1px solid",
          borderColor: "divider",
        }}
      >
        <Button
          variant={inline ? "outlined" : "text"}
          color={inline ? "warning" : "primary"}
          startIcon={inline ? <CleaningServices /> : undefined}
          onClick={
            inline
              ? () => {
                  setForm(initialValues);
                  setError("");
                }
              : onClose
          }
          disabled={saving || locating}
        >
          {inline ? "Limpar informações" : "Cancelar"}
        </Button>
        <Button
          variant="contained"
          type="submit"
          disabled={saving || locating || disabled}
          sx={{
            bgcolor: "#238442",
            color: "#fff",
            "&:hover": { bgcolor: "#1b6d35" },
          }}
        >
          {saving ? "Salvando…" : item?.id ? "Salvar alterações" : submitLabel}
        </Button>
      </DialogActions>
    </>
  );
  return inline ? (
    <Paper
      component="form"
      onSubmit={salvar}
      elevation={3}
      sx={{ width: "100%", borderRadius: 2, overflow: "hidden" }}
    >
      {content}
    </Paper>
  ) : (
    <Dialog
      open={open}
      onClose={(_, reason) => {
        if (!saving && !locating && reason !== "backdropClick") onClose?.();
      }}
      aria-labelledby={formId + "-title"}
      maxWidth="md"
      fullWidth
      fullScreen={fullScreen}
      slotProps={{
        paper: {
          component: "form",
          onSubmit: salvar,
          sx: { borderRadius: fullScreen ? 0 : 2 },
        },
      }}
    >
      {content}
    </Dialog>
  );
}
