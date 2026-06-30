import { Box, Grid, Paper, TextField, Typography, Button, Link, } from "@mui/material";
import { useState } from "react";
import { Terrain, LocationOn, CleaningServices } from "@mui/icons-material";
import DataTableContainer from "../components/DataTableContainer";
import EditModal from "../components/EditModal";
import { hasValue } from "@aalencarv/common-utils";
import AlertInformation from "../components/AlertInformation";

const ENDPOINT = "http://localhost:8080/api/terrenos";

export default function Terrenos() {

    const [apelido, setApelido] = useState('');
    const [tamTerreno, setTamTerreno] = useState('');
    const [regCart, setRegCart] = useState('');
    const [certNegat, setCertNegat] = useState('');
    const [car, setCar] = useState('');
    const [ccir, setCcir] = useState('');
    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');
    const [openAlert, setOpenAlert] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [terrenoEditando, setTerrenoEditando] = useState(null);
    const [salvando, setSalvando] = useState(false);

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
        if (salvando) return;
        setSalvando(true);
        try {
            const body = {
                usuario: { id: 1 },
                apelido: apelido,
                areaHectares: Number(tamTerreno),
                registroCartorio: regCart,
                certidaoNegativa: certNegat,
                car: car,
                ccir: ccir,
                leiProtecaoVegetacao: "",
                zoneamento: "URBANO",
                regularidadeFiscal: "",
                latitude: Number(latitude),
                longitude: Number(longitude)
            };

            console.log("Enviando:", body);

            const response = await fetch(ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            if (!response.ok) {
                const erro = await response.text();
                console.error("Erro do backend:", erro);
                throw new Error(`Erro ${response.status}`);
            }

            const data = await response.json();
            console.log("Terreno salvo:", data);

            cleanChange();
            setRefreshKey((k) => k + 1);

        } catch (error) {
            console.error(error);
            setOpenAlert(true);
        } finally {
            setSalvando(false);
        }
    }

    const ValidarDados = () => {
        if (hasValue(apelido) && hasValue(tamTerreno) && hasValue(latitude) && hasValue(longitude)) {
            SalvarTerreno();
        } else {
            setOpenAlert(true);
        }
    };

    const handleChange = (event) => {
        let value = event.target.value;
        value = value.replace(",", ".");
        if (/^\d*\.?\d*$/.test(value)) {
            setTamTerreno(value);
        }
    };

    const handleKeyDown = (event) => {
        if (["e", "E", "+", "-"].includes(event.key)) {
            event.preventDefault();
        }
    };

    const cleanChange = () => {
        setApelido("");
        setTamTerreno("");
        setRegCart("");
        setCertNegat("");
        setCar("");
        setCcir("");
        setLatitude("");
        setLongitude("");
    };

    const columns = [
        { field: "areaHectares", headerName: "Área (ha)" },
        { field: "registroCartorio", headerName: "Registro Cartório" },
        { field: "certidaoNegativa", headerName: "Certidão Negativa" },
        { field: "latitude", headerName: "Latitude" },
        { field: "longitude", headerName: "Longitude" },
    ];

    const terrenoFields = [
        { field: "areaHectares", label: "Área Total (ha)", type: "text" },
        { field: "registroCartorio", label: "Registro de Cartório", type: "text" },
        { field: "certidaoNegativa", label: "Certidão Negativa", type: "text" },
        { field: "latitude", label: "Latitude", type: "text" },
        { field: "longitude", label: "Longitude", type: "text" },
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
            <Paper
                elevation={10}
                sx={{
                    width: "100%",
                    maxWidth: "100%",
                    borderRadius: 2,
                    overflow: "hidden",
                }}
            >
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

                        <Grid width="49%">
                            <Typography>Área Total em Hectares</Typography>
                            <TextField
                                fullWidth
                                size="small"
                                value={tamTerreno}
                                onChange={handleChange}
                                onKeyDown={handleKeyDown}
                                inputProps={{
                                    inputMode: "decimal",
                                    pattern: "[0-9]*",
                                }}
                            />
                        </Grid>

                        <Grid width={'100%'} display={'flex'} direction={'row'} container spacing={2}>
                            <Grid width={'49%'}>
                                <Typography>Registro de Cartorio</Typography>
                                <TextField
                                    fullWidth
                                    size="small"
                                    value={regCart}
                                    onChange={(e) => setRegCart(e.target.value)}
                                />
                            </Grid>
                            <Grid width={'49%'}>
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
                            <Grid width={'49%'}>
                                <Typography>CAR</Typography>
                                <TextField
                                    fullWidth
                                    size="small"
                                    value={car}
                                    onChange={(e) => setCar(e.target.value)}
                                />
                            </Grid>
                            <Grid width={'49%'}>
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
                            <Grid width={'100%'}>
                                <Typography variant="subtitle1">Localização GPS</Typography>
                            </Grid>
                            <Grid width={'49%'}>
                                <Typography variant="body2" color="#6d6565ff">Latitude</Typography>
                                <TextField
                                    fullWidth
                                    size="small"
                                    value={latitude}
                                    onChange={(e) => setLatitude(e.target.value)}
                                />
                            </Grid>
                            <Grid width={'49%'}>
                                <Typography variant="body2" color="#6d6565ff">Longitude</Typography>
                                <TextField
                                    fullWidth
                                    size="small"
                                    value={longitude}
                                    onChange={(e) => setLongitude(e.target.value)}
                                />
                            </Grid>
                        </Grid>

                        <Grid width={'100%'}>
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

                        <Grid width={'100%'} display={'flex'} justifyContent={'flex-end'} gap={2} mt={2}>
                            <Button
                                variant="outlined"
                                color="warning"
                                startIcon={<CleaningServices />}
                                onClick={cleanChange}
                                disabled={salvando}
                            >
                                Limpar Informações
                            </Button>
                            <Button
                                variant="contained"
                                sx={{
                                    backgroundColor: "#2ba23f",
                                    "&:hover": { backgroundColor: "#248a35" },
                                }}
                                onClick={ValidarDados}
                                disabled={salvando}
                            >
                                {salvando ? "Salvando..." : "Criar Terreno"}
                            </Button>
                        </Grid>
                    </Grid>
                </Grid>
            </Paper>

            <Grid width={"100%"} sx={{ m: 2 }}>
                <DataTableContainer
                    key={refreshKey}
                    url={ENDPOINT}
                    title="Terrenos Cadastrados"
                    columns={columns}
                    showActions
                    onEdit={(row) => setTerrenoEditando(row)}
                    rowsPerPageOptions={[3, 5, 10]}
                />
            </Grid>

            <EditModal
                open={!!terrenoEditando}
                item={terrenoEditando}
                url={ENDPOINT}
                fields={terrenoFields}
                title="Editar Terreno"
                onClose={() => setTerrenoEditando(null)}
                onSaved={() => setRefreshKey((k) => k + 1)}
            />
        </Box>
    );
}