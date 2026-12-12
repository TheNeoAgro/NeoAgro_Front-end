import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  EditOutlined,
  DeleteOutline,
  InboxOutlined,
} from "@mui/icons-material";
export default function UniversalTable({
  columns = [],
  data = [],
  title = "Registros",
  loading = false,
  error,
  showActions = false,
  onEdit,
  onDelete,
  rowsPerPageOptions = [5, 10, 25],
}) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(rowsPerPageOptions[0]);
  const lastPage = Math.max(0, Math.ceil(data.length / rowsPerPage) - 1);
  const safePage = Math.min(page, lastPage);
  useEffect(() => {
    setPage((previous) => Math.min(previous, lastPage));
  }, [lastPage]);
  return (
    <Paper sx={{ overflow: "hidden", minWidth: 0, p: 2 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        justifyContent="space-between"
        sx={{ mb: 2 }}
      >
        <Typography variant="h6">{title}</Typography>
        <Typography variant="caption" color="text.secondary">
          {data.length} registro{data.length !== 1 ? "s" : ""}
        </Typography>
      </Stack>
      {error && (
        <Alert severity="error" sx={{ mx: 2, mb: 2 }}>
          {error}
        </Alert>
      )}
      {loading ? (
        <Box
          role="status"
          aria-label="Carregando registros"
          sx={{ textAlign: "center", p: 6 }}
        >
          <CircularProgress size={28} />
        </Box>
      ) : data.length === 0 ? (
        <Stack alignItems="center" spacing={1} sx={{ p: 6 }}>
          <InboxOutlined sx={{ fontSize: 42, color: "text.disabled" }} />
          <Typography fontWeight={600}>Nenhum registro por aqui</Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            Cadastre o primeiro item ou ajuste os filtros.
          </Typography>
        </Stack>
      ) : (
        <TableContainer sx={{ maxWidth: "100%", overflowX: "auto" }}>
          <Table sx={{ minWidth: 560 }} aria-label={title}>
            <TableHead>
              <TableRow>
                {columns.map((column) => (
                  <TableCell key={column.field}>
                    <strong>{column.headerName}</strong>
                  </TableCell>
                ))}
                {showActions && (
                  <TableCell align="right">
                    <strong>Ações</strong>
                  </TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {data
                .slice(safePage * rowsPerPage, (safePage + 1) * rowsPerPage)
                .map((row) => (
                  <TableRow key={row.id} hover>
                    {columns.map((column) => (
                      <TableCell key={column.field}>
                        {column.renderCell
                          ? column.renderCell(row[column.field], row)
                          : (row[column.field] ?? "—")}
                      </TableCell>
                    ))}
                    {showActions && (
                      <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                        <Tooltip title="Editar">
                          <IconButton
                            color="primary"
                            size="small"
                            aria-label={`Editar ${row.apelido || row.nome || row.nomeComercial || row.id}`}
                            onClick={() => onEdit?.(row)}
                          >
                            <EditOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        {onDelete && (
                          <Tooltip title="Excluir">
                            <IconButton
                              color="error"
                              size="small"
                              aria-label={`Excluir ${row.apelido || row.nome || row.nomeComercial || row.id}`}
                              onClick={() => onDelete?.(row)}
                            >
                              <DeleteOutline fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      {data.length > 0 && (
        <TablePagination
          component="div"
          count={data.length}
          page={safePage}
          rowsPerPage={rowsPerPage}
          onPageChange={(_, value) => setPage(value)}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(Number(event.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={rowsPerPageOptions}
          labelRowsPerPage="Itens por página"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}–${to} de ${count}`
          }
          sx={{
            "& .MuiTablePagination-toolbar": { flexWrap: "wrap", justifyContent: "flex-end", pl: 1 },
            "& .MuiTablePagination-spacer": {
              display: { xs: "none", sm: "block" },
            },
          }}
        />
      )}
    </Paper>
  );
}
