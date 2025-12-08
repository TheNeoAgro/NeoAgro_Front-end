import React, { useState } from "react";
import {
  Table as MuiTable, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip, IconButton,
  TablePagination, Typography, Box
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

const UniversalTable = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(3);

  const dados = [
    { nome: "Fazenda São João", area: "50 ha", localizacao: "-22.1234, -47.9876", status: "Ativo" },
    { nome: "Sítio Primavera", area: "12 ha", localizacao: "-22.1567, -47.9234", status: "Ativo" },
    { nome: "Chácara Boa Vista", area: "8 ha", localizacao: "-22.1345, -47.9567", status: "Inativo" },
    { nome: "Sítio Bela Flor", area: "15 ha", localizacao: "-22.1456, -47.9456", status: "Ativo" },
    { nome: "Fazenda Horizonte", area: "25 ha", localizacao: "-22.1890, -47.9765", status: "Inativo" },
    { nome: "Chácara Esperança", area: "9 ha", localizacao: "-22.1250, -47.9123", status: "Ativo" },
    { nome: "Sítio Recanto Verde", area: "14 ha", localizacao: "-22.1112, -47.9321", status: "Ativo" },
    { nome: "Fazenda Boa Terra", area: "30 ha", localizacao: "-22.1678, -47.9543", status: "Inativo" },
    { nome: "Sítio do Sol", area: "10 ha", localizacao: "-22.1434, -47.9231", status: "Ativo" },
    { nome: "Chácara Santa Luzia", area: "7 ha", localizacao: "-22.1356, -47.9120", status: "Ativo" },
    { nome: "Fazenda Aurora", area: "60 ha", localizacao: "-22.1989, -47.9898", status: "Ativo" },
    { nome: "Sítio Boa Esperança", area: "20 ha", localizacao: "-22.1230, -47.9420", status: "Inativo" },
  ];
  const propriedadesTab = Object.keys(dados[0])  
  console.log(propriedadesTab)

  function capitalizeFirst(str) {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Paper sx={{ width: "100%", overflow: "hidden", p: 2 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Dados Cadastrados
      </Typography>

      <TableContainer>
       <MuiTable>
      <TableBody>
        <TableRow>
          {propriedadesTab.map((p, i) => (
            <TableCell key={i}>
              <strong>{capitalizeFirst(p)}</strong>
            </TableCell>
          ))}
        </TableRow>
      </TableBody>

          <TableBody>
            {dados
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((linha, i) => (
                <TableRow key={i} hover>
                  {Object.entries(linha).map(([chave, valor], index) => (
                    <TableCell key={index}>
                      {chave === "status" ? (
                        <Chip
                          label={valor}
                          color={valor === "Ativo" ? "success" : "warning"}
                          size="small"
                        />
                      ) : (
                        valor
                      )}
                    </TableCell>
                  ))}
                  <TableCell>
                    <IconButton color="primary" size="small">
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" size="small">
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </MuiTable>
      </TableContainer>

      <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mt: 1 }}>
        <Typography variant="body2" sx={{ ml: 2 }}>
          Mostrando {page * rowsPerPage + 1} a{" "}
          {Math.min((page + 1) * rowsPerPage, dados.length)} de {dados.length} resultados
        </Typography>
        <TablePagination
          component="div"
          count={dados.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[3, 5, 10]}
          labelRowsPerPage="Itens por página"
        />
      </Box>
    </Paper>
  );
};

export default UniversalTable;
