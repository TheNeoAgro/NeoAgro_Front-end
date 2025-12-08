import {Box,Grid,Paper,TextField,Typography,Button,Link,  } from "@mui/material";       
import { useState } from "react";
import { Terrain, LocationOn, CleaningServices } from "@mui/icons-material";
import DataTable from "../components/UniversalTable";
import { hasValue } from "@aalencarv/common-utils";
import AlertInformation from "../components/AlertInformation";
        
export default function Terrenos() {

    const [apelido , setApelido] = useState('');
    const [tamTerreno, setTamTerreno] = useState('');
    const [regCart, setRegCart] = useState('');
    const [certNegat, setCertNegat] = useState('');
    const [car, setCar] = useState('');
    const [ccir, setCcir] = useState('');
    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');
    const [openAlert, setOpenAlert] = useState(Boolean);



    const pegarLocalizacao = () => {
        if (!navigator.geolocation) {
            alert("Geolocalização não é suportada pelo seu navegador.");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                setLatitude(latitude.toFixed(6));
                setLongitude(longitude.toFixed(6));
            },
            (error) => {
                console.error("Erro ao obter localização:", error);
                alert("Não foi possível obter a localização.");
            }
        );
    };
    async function SalvarTerreno() {
       try {
       
        const body = {
            "usuario": {"id": 3},
            "registroCartorio": regCart,
            "certidaoNegativa": certNegat,
            "leiProtecaoVegetacao": '',
            "zoneamento":"URBANO",
            "regularidadeFiscal":"",
            "latitude":latitude,
            "longitude":longitude
        }

        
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
        if(hasValue(apelido) && hasValue(tamTerreno) && hasValue(latitude) && hasValue(longitude)) {
            console.log('aqui')
            SalvarTerreno();
        } else {
            setOpenAlert(true);
            console.log(openAlert);
            
        }
    }
    const handleChange = (event) => {
        let value = event.target.value;

        // Substitui vírgula por ponto (padroniza para decimal)
        value = value.replace(",", ".");

        // Permite apenas dígitos e um único ponto decimal
        if (/^\d*\.?\d*$/.test(value)) {
            setTamTerreno(value);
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
        setTamTerreno('')
        setRegCart('')
        setCertNegat('')
        setCar('')
        setCcir('')
        setLatitude('')
        setLongitude('')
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
                        Cadastro de Terreno
                    </Typography>
                    <Typography variant="body2" color="#fff">
                        Preencha os dados do terreno do agricultor
                    </Typography>
                </Box>
                <Terrain sx={{ color: "#fff", fontSize: 32 }} />
            </Box>

            <Grid container spacing={2} p={3}>
                <Grid width={'100%'} display={"flex"} direction={'row'} container spacing={2}>
                    <Grid width={'49%'}>
                        <Typography>Apelido Terreno</Typography>
                        <TextField 
                            fullWidth 
                            size="small" 
                            value={apelido}
                            onChange={(e) => setApelido(e.target.value)}
                            />
                    </Grid>
                    
                    <Grid item width="49%">
                        <Typography>Área Total em Hectares</Typography>
                        <TextField
                            fullWidth
                            size="small"
                            value={tamTerreno} // ✅ usa o estado correto
                            onChange={handleChange}
                            onKeyDown={handleKeyDown} // ✅ impede caracteres inválidos
                            inputProps={{
                            inputMode: "decimal", // abre teclado numérico em mobile
                            pattern: "[0-9]*",    // ajuda com validação HTML
                            }}
                        />
                    </Grid>

                <Grid/>
                <Grid width={'100%'} display={'flex'} direction={'row'} container spacing={2}>
                    <Grid item width={'49%'}>
                        <Typography>Registro de Cartorio</Typography>
                        <TextField 
                            fullWidth 
                            size="small" 
                            value={regCart}
                            onChange={(e) => setRegCart(e.target.value)}
                            />
                    </Grid>
                    <Grid item width={'49%'}>
                        <Typography>Certidão negativa</Typography>
                        <TextField 
                            fullWidth 
                            size="small" 
                            value={certNegat}
                            onChange={(e) => setCertNegat(e.target.value)}
                            />
                    </Grid>
                </Grid>
                <Grid width={'100%'} display={'flex'} direction={'row'} container spacing={2}>
                    <Grid item width={'49%'}>
                        <Typography>CAR</Typography>
                            <TextField 
                                fullWidth 
                                size="small" 
                                value={car}
                                onChange={(e) => setCar(e.target.value)}
                            />
                    </Grid>
                    <Grid item width={'49%'}>
                        <Typography>CCIR</Typography>
                            <TextField 
                                fullWidth 
                                size="small" 
                                value={ccir}
                                onChange={(e) => setCcir(e.target.value)}
                            />
                    </Grid>
                </Grid>

                <Grid width={'100%'} display={'flex'} direction={'row'} container spacing={2}>
                    <Grid item xs={12} minWidth={'100%'}>
                        <Typography variant="subtitle1">Localização GPS</Typography>
                    </Grid>
                        <Grid width={'49%'}>
                            <Typography variant="body2" color="#6d6565ff">
                            Latitude
                            </Typography>
                            <TextField
                            fullWidth
                            size="small"
                            value={latitude}
                            onChange={(e) => setLatitude(e.target.value)}
                            />
                        </Grid>

                        <Grid width={'49%'}>
                            <Typography variant="body2" color="#6d6565ff">
                            Longitude
                            </Typography>
                            <TextField
                            fullWidth
                            size="small"
                            value={longitude}
                            onChange={(e) => setLongitude(e.target.value)}
                            />
                        </Grid>
                </Grid>
                
                <Grid item xs={12}>
                    <Box display="flex" justifyContent="center" alignItems="center" gap={1}>
                        <LocationOn sx={{ color: "#2ba23f", fontSize: 20 }} />
                        <Link
                        href="#"
                        underline="hover"
                        color="green"
                        onClick={(e) => {
                            e.preventDefault();
                            pegarLocalizacao();
                        }}
                        >
                        Usar minha Localização atual
                        </Link>
                    </Box>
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
                            Criar Terreno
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

