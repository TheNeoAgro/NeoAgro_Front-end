import {
  Box,
  Grid,
  Paper,
  TextField,
  Typography,
  Button,
  Checkbox,
  FormControlLabel,
  Link,
  Avatar,
  ButtonBase,
} from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import PersonIcon from "@mui/icons-material/Person";
import { useState } from "react";
import { MuiTelInput } from "mui-tel-input";
import dayjs from "dayjs";

export default function Register() {
    const [name , setName] = useState('');
    const [email, setEmail] = useState('');
    const [cpf, setCpf] = useState('');
    const [dateBirth, setDateBirth] = useState(dayjs());
    const [password, setPassword] = useState('');
    const [confirmPasword, setConfirmPassword] = useState('');
    const [tel, setTel] = useState('');
    const [term, setTerm] = useState('');
    const [avatarSrc, setAvatarSrc] = useState(undefined)

    const handleAvatarChange = (event) => {
        const file = event.target.files?.[0];
        if (file) {
        // Read the file as a data URL
        const reader = new FileReader();
        reader.onload = () => {
            setAvatarSrc(reader.result);
        };
        reader.readAsDataURL(file);
        }
    };
  return (
    <Box
      sx={{
        width: "100vw",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f3f4f6", // fundo cinza claro
        p: 2,
      }}
    >
        <Paper
            elevation={3}
            sx={{
            width: "100%",
            maxWidth: "70%", // largura máxima para telas grandes
            borderRadius: 2,
            overflow: "hidden",
            }}
        >
        {/* Header */}
            <Box
            sx={{
                width: "95%",
                backgroundColor: "#2ba23f",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                px: 3,
                py: 2,
            }}
            >
                <Box>
                    <Typography variant="h6" color="#fff" fontWeight={600}>
                    Criar Conta
                    </Typography>
                    <Typography variant="body2" color="#fff">
                    Preencha os campos abaixo para se cadastrar
                    </Typography>
                </Box>
                <PersonAddAltIcon sx={{ color: "#fff", fontSize: 32 }} />
            </Box>

            <Grid container spacing={2} p={3}>
                <Grid width={'100%'} display={"flex"} direction={'row'} container spacing={2}>
                    <Grid width={'49%'}>
                        <Typography>Nome Completo</Typography>
                        <TextField 
                            fullWidth 
                            size="small" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            />
                    </Grid>
                    
                    <Grid item width={'49%'}>
                        <Typography>E-mail</Typography>
                        <TextField 
                            fullWidth 
                            size="small" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            />
                    </Grid>
                </Grid>       
                <Grid width={'100%'} display={'flex'} direction={'row'} container spacing={2}>
                    <Grid item width={'49%'}>
                        <Typography>CPF</Typography>
                        <TextField 
                            fullWidth 
                            size="small" 
                            value={cpf}
                            onChange={(e) => setCpf(e.target.value)}
                            />
                    </Grid>
                    <Grid item width={'49%'}>
                        <Typography>Data de Nascimento</Typography>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                                label="dd/mm/aaaa"
                                format="DD/MM/YYYY"
                                slotProps={{
                                textField: { size: "small", fullWidth: true },
                                }}
                                value={dateBirth}
                                onChange={(e) => setDateBirth(e)}
                            />
                        </LocalizationProvider>
                    </Grid>
                </Grid>
                <Grid width={'100%'} display={'flex'} direction={'row'} container spacing={2}>
                    <Grid item width={'49%'}>
                        <Typography>Senha</Typography>
                            <TextField 
                                fullWidth 
                                size="small" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                type="password"
                            />
                    </Grid>

                    <Grid item width={'49%'}>
                        <Typography>Confirmar Senha</Typography>
                        <TextField 
                            fullWidth 
                            size="small" 
                            value={confirmPasword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            type="password"
                        />
                    </Grid>
                </Grid>
                <Grid container spacing={2} sx={{ width: "100%", display: "flex", flexDirection: "row" }}>
                    <Grid item width={'49%'}>
                        <Typography>Telefone</Typography>
                        <MuiTelInput
                        fullWidth
                        defaultCountry="BR"
                        size="small"
                        value={tel}
                        onChange={(value) => setTel(value)}
                        />
                    </Grid>
                    <Grid item width={'49%'} alignContent="end">
                        <Typography>Foto de Perfil</Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                            <Avatar alt="Upload new avatar" src={avatarSrc} sx={{ width: 56, height: 56 }} />

                            {/* Input escondido */}
                            <input
                            type="file"
                            accept="image/*"
                            id="avatar-upload"
                            style={{ display: "none" }}
                            onChange={handleAvatarChange}
                            />

                            {/* Botão que abre o input */}
                            <Button
                            variant='contained'
                            component="label"
                            htmlFor="avatar-upload"
                            sx={{ 
                                borderRadius: "40px" , 
                                backgroundColor:'#DCDDDE',
                                textEmphasisColor:'black'
                            }}
                            >
                            Selecionar Foto
                            </Button>
                        </Box>
                    </Grid>
                    

                {/* Checkbox termos */}
                <Grid item xs={12}>
                    <FormControlLabel
                    control={
                        <Checkbox 
                            checked={term}
                            onChange={(e) => setTerm(e.target.value)}
                        />
                    }
                    label={
                        <Typography variant="body2">
                        Eu concordo com os{" "}
                        <Link href="#" underline="hover" color="green">
                            Termos de Serviço
                        </Link>{" "}
                        e{" "}
                        <Link href="#" underline="hover" color="green">
                            Política de Privacidade
                        </Link>
                        </Typography>
                    }
                    />
                </Grid>

                {/* Botões */}
                <Grid item width={'100%'} container spacing={2} mt={2} justifyContent={'flex-end'}>
                    <Grid item >
                        <Button 
                            variant="outlined"
                            href="/"
                        >
                            Voltar
                        </Button>
                    </Grid>
                    <Grid item alignItems={'end'} >
                        <Button
                        variant="contained"
                        sx={{
                            backgroundColor: "#2ba23f",
                            "&:hover": { backgroundColor: "#248a35" },
                        }}
                        >
                            Criar Conta
                        </Button>
                    </Grid>
                </Grid>
            </Grid>
        </Grid>
      </Paper>
    </Box>
  );
}
