import {
  Box,
  Grid,
  Paper,
  TextField,
  Typography,
  Button,
  Select,
  MenuItem,
  FormControl,
} from "@mui/material";
import { useState } from "react";
import { PersonAdd, CleaningServices } from "@mui/icons-material";
import DataTableContainer from "../components/DataTableContainer";
import EditModal from "../components/EditModal";
import AlertInformation from "../components/AlertInformation";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";

const ENDPOINT = "http://localhost:8080/api/usuarios";

// formata 2003-09-21 -> 21/09/2003 (exibição na tabela)
function formatarData(iso) {
  if (!iso) return "";
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

// formata 12012312322 -> 120.123.123-22
function formatarCpf(cpf) {
  if (!cpf || cpf.length !== 11) return cpf;
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

export default function Agricultores() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [cpf, setCpf] = useState("");
  const [telefone, setTelefone] = useState("");
  const [dataNasc, setDataNasc] = useState(null);
  const [sexo, setSexo] = useState("");
  const [openAlert, setOpenAlert] = useState(false);
  const [agricultorEditando, setAgricultorEditando] = useState(null);

  // chave usada para forçar o DataTableContainer a refazer o fetch após salvar
  const [refreshKey, setRefreshKey] = useState(0);

  async function salvarAgricultor() {
    try {
      const body = {
        nome,
        email,
        senha,
        cpf,
        telefone,
        dataNascimento: dataNasc ? dayjs(dataNasc).format("YYYY-MM-DD") : null,
        sexo,
      };

      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`Erro na requisição: ${response.status}`);
      }

      const data = await response.json();
      console.log("Agricultor salvo:", data);

      limparCampos();
      setRefreshKey((k) => k + 1); // recarrega a tabela
    } catch (error) {
      console.error("Erro ao salvar:", error);
      setOpenAlert(true);
    }
  }

  function validarDados() {
    if (!nome || !cpf || !email) {
      setOpenAlert(true);
      return;
    }
    salvarAgricultor();
  }

  function handleCpfChange(event) {
    let value = event.target.value.replace(/\D/g, ""); // só dígitos
    setCpf(value);
  }

  function limparCampos() {
    setNome("");
    setEmail("");
    setSenha("");
    setCpf("");
    setTelefone("");
    setDataNasc(null);
    setSexo("");
  }

  const columns = [
    { field: "nome", headerName: "Nome" },
    { field: "email", headerName: "E-mail" },
    { field: "cpf", headerName: "CPF", renderCell: (valor) => formatarCpf(valor) },
    { field: "telefone", headerName: "Telefone" },
    {
      field: "dataNascimento",
      headerName: "Data de Nascimento",
      renderCell: (valor) => formatarData(valor),
    },
    {
      field: "sexo",
      headerName: "Sexo",
      renderCell: (valor) => (valor === "M" ? "Masculino" : valor === "F" ? "Feminino" : valor),
    },
  ];

  // config dos campos do modal de edição — independente da config das colunas da tabela
  const editFields = [
    { field: "nome", label: "Nome Completo", type: "text", fullWidth: true },
    { field: "email", label: "E-mail", type: "text" },
    { field: "senha", label: "Nova Senha (opcional)", type: "password" },
    { field: "cpf", label: "CPF", type: "text" },
    { field: "telefone", label: "Telefone", type: "text" },
    { field: "dataNascimento", label: "Data de Nascimento", type: "date" },
    {
      field: "sexo",
      label: "Sexo",
      type: "select",
      options: [
        { value: "M", label: "Masculino" },
        { value: "F", label: "Feminino" },
      ],
    },
  ];

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "60%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        backgroundColor: "#f3f4f6",
        p: 2,
      }}
    >
      <Paper elevation={10} sx={{ width: "100%", maxWidth: "100%", borderRadius: 2, overflow: "hidden" }}>
        {/* Header */}
        <Box
          sx={{
            width: "100%",
            backgroundColor: "#2ba23f",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            px: 3,
            py: 2,
          }}
        >
          <AlertInformation open={openAlert} onClose={() => setOpenAlert(false)} />
          <Box>
            <Typography variant="h6" color="#fff" fontWeight={600}>
              Cadastro de Agricultor
            </Typography>
            <Typography variant="body2" color="#fff">
              Preencha os dados do agricultor
            </Typography>
          </Box>
          <PersonAdd sx={{ color: "#fff", fontSize: 32 }} />
        </Box>

        <Grid container spacing={2} p={3}>
          <Grid width={"100%"} display={"flex"} direction={"row"} container spacing={2}>
            <Grid width={"49%"}>
              <Typography>Nome Completo</Typography>
              <TextField fullWidth size="small" value={nome} onChange={(e) => setNome(e.target.value)} />
            </Grid>

            <Grid item width="49%">
              <Typography>CPF</Typography>
              <TextField
                fullWidth
                size="small"
                value={cpf}
                onChange={handleCpfChange}
                inputProps={{ inputMode: "numeric", pattern: "[0-9]*", maxLength: 11 }}
              />
            </Grid>
          </Grid>

          <Grid width={"100%"} display={"flex"} direction={"row"} container spacing={2}>
            <Grid item width={"49%"}>
              <Typography>E-mail</Typography>
              <TextField fullWidth size="small" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Grid>
            <Grid item width={"49%"}>
              <Typography>Senha</Typography>
              <TextField
                fullWidth
                size="small"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
            </Grid>
          </Grid>

          <Grid width={"100%"} display={"flex"} direction={"row"} container spacing={2}>
            <Grid item width={"49%"}>
              <Typography sx={{ marginBottom: "4px" }}>Telefone</Typography>
              <TextField fullWidth size="small" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
            </Grid>
            <Grid item width={"49%"}>
              <Typography sx={{ marginBottom: "-2.5px" }}>Data de Nascimento</Typography>
              <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="pt-br">
                <DemoContainer components={["DatePicker"]}>
                  <DatePicker
                    label="Data"
                    format="DD/MM/YYYY"
                    value={dataNasc}
                    onChange={(e) => setDataNasc(e)}
                    slotProps={{ textField: { size: "small", fullWidth: true } }}
                  />
                </DemoContainer>
              </LocalizationProvider>
            </Grid>
          </Grid>

          <Grid width={"100%"} display={"flex"} direction={"row"} container spacing={2}>
            <Grid item width={"49%"}>
              <Typography>Sexo</Typography>
              <FormControl fullWidth size="small">
                <Select value={sexo} onChange={(e) => setSexo(e.target.value)}>
                  <MenuItem value="M">Masculino</MenuItem>
                  <MenuItem value="F">Feminino</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {/* Botões */}
          <Grid item width={"100%"} container spacing={2} mt={2} justifyContent={"flex-end"}>
            <Grid item>
              <Button variant="outlined" color="warning" startIcon={<CleaningServices />} onClick={limparCampos}>
                Limpar Informações
              </Button>
            </Grid>
            <Grid item alignItems={"end"}>
              <Button
                variant="contained"
                sx={{ backgroundColor: "#2ba23f", "&:hover": { backgroundColor: "#248a35" } }}
                onClick={validarDados}
              >
                Salvar Agricultor
              </Button>
            </Grid>
          </Grid>
        </Grid>
      </Paper>

      <Grid width={"100%"} sx={{ m: 2 }}>
        <DataTableContainer
          key={refreshKey} // força refetch quando um novo agricultor é salvo
          url={ENDPOINT}
          title="Dados Cadastrados"
          columns={columns}
          showActions
          onEdit={(row) => setAgricultorEditando(row)}
          rowsPerPageOptions={[3, 5, 10]}
        />
      </Grid>

      {/* Modal genérico de edição: a mesma EditModal serve para qualquer tabela,
          basta trocar url/fields/title */}
      <EditModal
        open={!!agricultorEditando}
        item={agricultorEditando}
        url={ENDPOINT}
        fields={editFields}
        title="Editar Agricultor"
        onClose={() => setAgricultorEditando(null)}
        onSaved={() => setRefreshKey((k) => k + 1)}
      />
    </Box>
  );
}