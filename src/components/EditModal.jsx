import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  TextField,
  Select,
  MenuItem,
  FormControl,
  Typography,
  Button,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";

/**
 * Modal de edição genérico e reutilizável para QUALQUER entidade
 * (usuário, terreno, produto, etc.) — não conhece nada de domínio.
 *
 * Quem define os campos é quem usa o modal, passando `fields`.
 * O modal monta o form, faz PUT em `${url}/${item.id}` e devolve
 * o objeto salvo via `onSaved`.
 *
 * Tipos de campo suportados (field.type):
 *   "text"     -> TextField comum
 *   "password" -> TextField type=password, opcional (só envia se preenchido)
 *   "date"     -> DatePicker (valor salvo como YYYY-MM-DD)
 *   "select"   -> Select, precisa de field.options: [{ value, label }]
 *
 * Exemplo de uso (usuários):
 *
 * const usuarioFields = [
 *   { field: "nome", label: "Nome Completo", type: "text" },
 *   { field: "email", label: "E-mail", type: "text" },
 *   { field: "senha", label: "Nova Senha (opcional)", type: "password" },
 *   { field: "cpf", label: "CPF", type: "text" },
 *   { field: "telefone", label: "Telefone", type: "text" },
 *   { field: "dataNascimento", label: "Data de Nascimento", type: "date" },
 *   { field: "sexo", label: "Sexo", type: "select", options: [
 *       { value: "M", label: "Masculino" },
 *       { value: "F", label: "Feminino" },
 *   ]},
 * ];
 *
 * <EditModal
 *   open={!!itemEditando}
 *   item={itemEditando}
 *   url="http://localhost:8080/api/usuarios"
 *   fields={usuarioFields}
 *   title="Editar Usuário"
 *   onClose={() => setItemEditando(null)}
 *   onSaved={() => setRefreshKey(k => k + 1)}
 * />
 *
 * Para reutilizar em outra tabela (ex: terrenos), basta trocar
 * `url`, `fields` e `title` — nenhuma lógica nova é necessária.
 */
export default function EditModal({ open, item, url, fields = [], title = "Editar Registro", onClose, onSaved }) {
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // sempre que um novo item for passado, repopula o form a partir dos fields configurados
  useEffect(() => {
    if (item) {
      const initial = {};
      fields.forEach(({ field, type }) => {
        if (type === "password") {
          initial[field] = ""; // senha nunca vem preenchida, só se o usuário digitar uma nova
        } else if (type === "date") {
          initial[field] = item[field] ? dayjs(item[field]) : null;
        } else {
          initial[field] = item[field] ?? "";
        }
      });
      setForm(initial);
      setError(null);
    }
  }, [item, fields]);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSalvar() {
    setSaving(true);
    setError(null);

    try {
      const body = { ...item }; // preserva campos não editáveis (id, criadoEm, roles, etc.)

      fields.forEach(({ field, type }) => {
        if (type === "password") {
          if (form[field]) {
            body[field] = form[field];
          }
          // se não digitou senha nova, não sobrescreve (não inclui no body)
        } else if (type === "date") {
          body[field] = form[field] ? dayjs(form[field]).format("YYYY-MM-DD") : null;
        } else {
          body[field] = form[field];
        }
      });

      const response = await fetch(`${url}/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`Erro ao salvar: ${response.status}`);
      }

      const saved = await response.json().catch(() => body);
      onSaved?.(saved);
      onClose?.();
    } catch (err) {
      console.error("Erro ao salvar:", err);
      setError("Não foi possível salvar as alterações.");
    } finally {
      setSaving(false);
    }
  }

  if (!item) return null;

  function renderField({ field, label, type, options }) {
    if (type === "select") {
      return (
        <FormControl fullWidth size="small">
          <Select value={form[field] ?? ""} onChange={(e) => handleChange(field, e.target.value)}>
            {options?.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      );
    }

    if (type === "date") {
      return (
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="pt-br">
          <DemoContainer components={["DatePicker"]}>
            <DatePicker
              format="DD/MM/YYYY"
              value={form[field] ?? null}
              onChange={(value) => handleChange(field, value)}
              slotProps={{ textField: { size: "small", fullWidth: true } }}
            />
          </DemoContainer>
        </LocalizationProvider>
      );
    }

    return (
      <TextField
        fullWidth
        size="small"
        type={type === "password" ? "password" : "text"}
        placeholder={type === "password" ? "Deixe em branco para manter a atual" : undefined}
        value={form[field] ?? ""}
        onChange={(e) => handleChange(field, e.target.value)}
      />
    );
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          {fields.map((f) => (
            <Grid item xs={12} sm={f.fullWidth ? 12 : 6} key={f.field}>
              <Typography variant="body2">{f.label}</Typography>
              {renderField(f)}
            </Grid>
          ))}

          {error && (
            <Grid item xs={12}>
              <Typography color="error" variant="body2">
                {error}
              </Typography>
            </Grid>
          )}
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          sx={{ backgroundColor: "#2ba23f", "&:hover": { backgroundColor: "#248a35" } }}
          onClick={handleSalvar}
          disabled={saving}
        >
          {saving ? "Salvando..." : "Salvar Alterações"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}