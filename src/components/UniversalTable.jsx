import React, { useState } from "react";
import {
  Table as MuiTable,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Paper,
  Chip,
  IconButton,
  TablePagination,
  Typography,
  Box,
  CircularProgress,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

/**
 * Tabela genérica e reutilizável.
 *
 * Não busca dados sozinha: recebe tudo via props. Quem cuida do fetch
 * é o componente "container" (ex: DataTableContainer).
 *
 * @param {Object[]} columns - [{ field: 'nome', headerName: 'Nome', renderCell?: (valor, linha) => node }]
 * @param {Object[]} data - linhas a exibir
 * @param {string} title - título exibido acima da tabela
 * @param {boolean} loading - exibe spinner no lugar das linhas
 * @param {string} error - mensagem de erro, se houver
 * @param {boolean} showActions - exibe coluna de editar/excluir
 * @param {(row:Object) => void} onEdit
 * @param {(row:Object) => void} onDelete
 * @param {number[]} rowsPerPageOptions
 */
const UniversalTable = ({
  columns = [],
  data = [],
  title = "Dados Cadastrados",
  loading = false,
  error = null,
  showActions = false,
  onEdit,
  onDelete,
  rowsPerPageOptions = [3, 5, 10],
}) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(rowsPerPageOptions[0]);

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginated = data.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Paper sx={{ width: "100%", overflow: "hidden", p: 2 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        {title}
      </Typography>

      <TableContainer>
        <MuiTable>
          <TableBody>
            <TableRow>
              {columns.map((col) => (
                <TableCell key={col.field}>
                  <strong>{col.headerName}</strong>
                </TableCell>
              ))}
              {showActions && (
                <TableCell>
                  <strong>Ações</strong>
                </TableCell>
              )}
            </TableRow>
          </TableBody>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={columns.length + (showActions ? 1 : 0)} align="center">
                  <Box display="flex" justifyContent="center" py={3}>
                    <CircularProgress size={28} />
                  </Box>
                </TableCell>
              </TableRow>
            ) : error ? (
              <TableRow>
                <TableCell colSpan={columns.length + (showActions ? 1 : 0)} align="center">
                  <Typography color="error" variant="body2" py={3}>
                    {error}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length + (showActions ? 1 : 0)} align="center">
                  <Typography variant="body2" py={3} color="text.secondary">
                    Nenhum registro encontrado.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((row, i) => (
                <TableRow key={row.id ?? i} hover>
                  {columns.map((col) => (
                    <TableCell key={col.field}>
                      {col.renderCell ? (
                        col.renderCell(row[col.field], row)
                      ) : col.field === "status" ? (
                        <Chip
                          label={row[col.field]}
                          color={row[col.field] === "Ativo" ? "success" : "warning"}
                          size="small"
                        />
                      ) : (
                        row[col.field]
                      )}
                    </TableCell>
                  ))}
                  {showActions && (
                    <TableCell>
                      <IconButton color="primary" size="small" onClick={() => onEdit?.(row)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton color="error" size="small" onClick={() => onDelete?.(row)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </MuiTable>
      </TableContainer>

      <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mt: 1 }}>
        <Typography variant="body2" sx={{ ml: 2 }}>
          {data.length > 0
            ? `Mostrando ${page * rowsPerPage + 1} a ${Math.min(
                (page + 1) * rowsPerPage,
                data.length
              )} de ${data.length} resultados`
            : ""}
        </Typography>
        <TablePagination
          component="div"
          count={data.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={rowsPerPageOptions}
          labelRowsPerPage="Itens por página"
        />
      </Box>
    </Paper>
  );
};

export default UniversalTable;