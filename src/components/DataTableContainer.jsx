import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import UniversalTable from "./UniversalTable";
import useFetchTableData from "../hooks/useFetchTableData";
export default function DataTableContainer({
  url,
  columns,
  title,
  showActions,
  allowDelete = true,
  onEdit,
  rowsPerPageOptions,
  fetchOptions,
  refreshKey = 0,
  filter,
}) {
  const { data, loading, error, deleteItem, refetch } = useFetchTableData(
    url,
    fetchOptions,
  );
  const [pending, setPending] = useState(null);
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    if (refreshKey) refetch();
  }, [refreshKey, refetch]);
  async function remove() {
    setDeleting(true);
    if (await deleteItem(pending.id)) setPending(null);
    setDeleting(false);
  }
  return (
    <>
      <UniversalTable
        columns={columns}
        data={filter ? data.filter(filter) : data}
        title={title}
        loading={loading}
        error={error}
        showActions={showActions}
        onEdit={onEdit}
        onDelete={allowDelete ? setPending : undefined}
        rowsPerPageOptions={rowsPerPageOptions}
      />
      <Dialog open={!!pending} onClose={() => !deleting && setPending(null)}>
        <DialogTitle>Excluir registro?</DialogTitle>
        <DialogContent>
          <Typography>
            Excluir “
            {pending?.apelido ||
              pending?.nome ||
              pending?.nomeComercial ||
              pending?.id}
            ”? Essa ação não pode ser desfeita. Registros com vínculos não podem
            ser excluídos.
          </Typography>
          {error && (
            <Typography color="error" sx={{ mt: 2 }}>
              {error}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button disabled={deleting} onClick={() => setPending(null)}>
            Cancelar
          </Button>
          <Button
            color="error"
            variant="contained"
            disabled={deleting}
            onClick={remove}
          >
            {deleting ? "Excluindo…" : "Excluir"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
