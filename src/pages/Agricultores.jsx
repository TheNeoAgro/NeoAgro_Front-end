import {Box,Grid,Paper,TextField,Typography,Button,Link, Select, MenuItem, InputLabel, FormControl,  } from "@mui/material";       
import { useState } from "react";
import { PersonAdd, LocationOn, CleaningServices } from "@mui/icons-material";
import DataTable from "../components/UniversalTable";
//import { hasValue } from "@aalengenerov/common-utils";
import AlertInformation from "../components/AlertInformation";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import 'dayjs/locale/pt-br';


        
export default function Terrenos() {

    const [nome , setnome] = useState('');
    const [cpf, setcpf] = useState('');
    const [telefone, setTelefone] = useState('');
    const [dataNasc, setDataNasc] = useState();
    const [genero, setGenero] = useState();
    const [endereco, setEndereco] = useState('');
    const [cidade, setCidade] = useState('');
    const [estado, setEstado] = useState('');
    const [openAlert, setOpenAlert] = useState(Boolean);



   
    async function SalvarTerreno() {
       try {
       
        const body = {
            "usuario": {"id": 3},
            "registrogenerotorio": telefone,
            "certidaoNegativa": dataNasc,
            "leiProtecaoVegetacao": '',
            "zoneamento":"URBANO",
            "regularidadeFiscal":"",
            "cidade":cidade,
            "estado":estado
        }


        const genero = ["Masculino","Femenino"]
    
        const response = await fetch(`http://localhost:8080/api/terrenos`, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

            if (!response.ok) {
                throw new Error(`Erro na requisição: ${response.status}`);
            }

            const data = await response.json();
            console.log('Salvando no banco:', data);
        } catch (error) {
        console.error('Erro ao salvar:', error);
        }
    }

    const ValidarDados = () => {
        console.log('salvando');
       //if(hasValue(nome) && hasValue(cpf)) {
            console.log('aqui')
            SalvarTerreno();
        //} else {
           // setOpenAlert(true);
            //console.log(openAlert);
            
        //}
    }
    const handleChange = (event) => {
        let value = event.target.value;

        // Substitui vírgula por ponto (padroniza para decimal)
        value = value.replace(",", ".");

        // Permite apenas dígitos e um único ponto decimal
        if (/^\d*\.?\d*$/.test(value)) {
            setcpf(value);
        }
        };
        
        const handleKeyDown = (event) => {
        // bloqueia letras e símbolos que type="number" normalmente aceita
        if (["e", "E", "+", "-", ].includes(event.key)) {
            event.preventDefault();
        }
    };
    const cleanChange = () => {
        console.log("Botão limpar clicado!");
        setcpf('')
        setTelefone('')
        setDataNasc('')
        setGenero('')
        setEndereco('')
        setCidade('')
        setEstado('')
    }


    return(
    <Box
        sx={{
        width: "100%",
        minHeight: "60%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection:"column",
        backgroundColor: "#f3f4f6", // fundo cinza claro
        p: 2,
        }}
    >
        <Paper
            elevation={10}
            sx={{
            width: "100%",
            maxWidth: "100%", // largura máxima para telas grandes
            borderRadius: 2,
            overflow: "hidden",
            }}
        >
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
                    <AlertInformation
                    open={openAlert}
                    onClose={() => setOpenAlert(false)}
                />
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
                <Grid width={'100%'} display={"flex"} direction={'row'} container spacing={2}>
                    <Grid width={'49%'}>
                        <Typography>Nome Completo</Typography>
                        <TextField 
                            fullWidth 
                            size="small" 
                            value={nome}
                            onChange={(e) => setnome(e.target.value)}
                            />
                    </Grid>
                    
                    <Grid item width="49%">
                        <Typography>CPF</Typography>
                        <TextField
                            fullWidth
                            size="small"
                            value={cpf} // ✅ usa o estado correto
                            onChange={handleChange}
                            onKeyDown={handleKeyDown} // ✅ impede generoacteres inválidos
                            inputProps={{
                            inputMode: "decimal", // abre teclado numérico em mobile
                            pattern: "[0-9]*",    // ajuda com validação HTML
                            }}
                        />
                    </Grid>

                <Grid/>
                <Grid width={'100%'} display={'flex'} direction={'row'} container spacing={2}>
                    <Grid item width={'49%'}>
                        <Typography sx={{ marginBottom: '4px' }}>Telefone</Typography>
                        <TextField 
                            fullWidth 
                            size="small" 
                            value={telefone}
                            onChange={(e) => setTelefone(e.target.value)}
                            />
                    </Grid>
                    <Grid item width={'49%'}>
                        <Typography sx={{ marginBottom: '-2.5px' }}>Data de Nascimento</Typography>
                        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="pt-br">
                            <DemoContainer components={['DatePicker']} >
                                <DatePicker 
                                    label="Data"
                                    format="DD/MM/YYYY"
                                    value={dataNasc} 
                                    onChange={(e) => setDataNasc(e)} 
                                     slotProps={{
                                        textField: {
                                            size: 'small',
                                            fullWidth: true
                                        }
                                    }}
                                />
                            </DemoContainer>
                        </LocalizationProvider>
                    </Grid>
                </Grid>
                <Grid width={'100%'} display={'flex'} direction={'row'} container spacing={2}>
                    <Grid item width={'49%'}>
                        <Typography>Gênero</Typography>
                        <FormControl fullWidth size="small">
                            <Select
                                value={genero}
                                label="Gênero"
                                onChange={(e) => setGenero(e.target.value)}
                            >
                                <MenuItem value="Masculino">Masculino</MenuItem>
                                <MenuItem value="Feminino">Feminino</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item width={'49%'}>
                        <Typography>Endereço</Typography>
                            <TextField 
                                fullWidth 
                                size="small" 
                                value={endereco}
                                onChange={(e) => setEndereco(e.target.value)}
                            />
                    </Grid>
                </Grid>

                <Grid width={'100%'} display={'flex'} direction={'row'} container spacing={2}>
                    <Grid item xs={12} minWidth={'100%'}>
                    </Grid>
                        <Grid width={'49%'}>
                            <Typography >
                                Cidade
                            </Typography>
                            <TextField
                            fullWidth
                            size="small"
                            value={cidade}
                            onChange={(e) => setCidade(e.target.value)}
                            />
                        </Grid>

                        <Grid item width={'49%'}>
                        <Typography>Estado</Typography>
                        <FormControl fullWidth size="small">
                            <Select
                                value={estado}
                                label="Estado"
                                onChange={(e) => setEstado(e.target.value)}
                            >
                                <MenuItem value="Paraná">Paraná</MenuItem>
                                <MenuItem value="Santa Catarina">Santa Catarina</MenuItem>
                                <MenuItem value="Santa Catarina">Mato Grosso do Sul</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    
                </Grid>
                

                {/* Botões */}
                <Grid item width={'100%'} container spacing={2} mt={2} justifyContent={'flex-end'}>
                    <Grid item >
                        <Button
                        variant="outlined"
                        color="warning"
                        startIcon={<CleaningServices />}
                        onClick={cleanChange}
                        >
                            Limpar Informações
                        </Button>
                    </Grid>
                    <Grid item alignItems={'end'} >
                        <Button
                            variant="contained"
                            sx={{
                                backgroundColor: "#2ba23f",
                                "&:hover": { backgroundColor: "#248a35" },
                            }}
                            onClick={ValidarDados}
                        >
                            Salvar Agricultor
                        </Button>
                    </Grid>
                </Grid>
            </Grid>
        </Grid>
        </Paper>
        <Grid width={"100%"} sx={{m:2}}>
            <DataTable/>
        </Grid>
    </Box>
    );
}

