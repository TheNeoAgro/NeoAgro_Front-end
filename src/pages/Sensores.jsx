import { useEffect, useState } from "react";
import { Alert, Box, Button, Card, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { DeleteOutline } from "@mui/icons-material";
import SensoresIot from "./SensoresIot";
import { apiFetch } from "../services/api";

export default function Sensores() {
 const [lista,setLista]=useState([]),[arquivados,setArquivados]=useState([]),[selecionado,setSelecionado]=useState("legado");
 const [original,setOriginal]=useState(null),[nome,setNome]=useState(""),[tipo,setTipo]=useState("AMBIENTE"),[dialog,setDialog]=useState(""),[criado,setCriado]=useState(null);
 const [erro,setErro]=useState(""),[ocupado,setOcupado]=useState(false),[urlBase,setUrlBase]=useState("");
 useEffect(()=>{setUrlBase(window.location.origin);Promise.all([apiFetch("/api/sensores"),apiFetch("/api/sensores/original").catch(e=>{if(e.status===404)return null;throw e;}),apiFetch("/api/sensores/arquivados")]).then(([sensores,legado,anteriores])=>{setLista(sensores);setOriginal(legado);setArquivados(anteriores);if(!legado?.visivel)setSelecionado(String(sensores[0]?.id||""));}).catch(e=>setErro(e.message));},[]);
 const atual=lista.find(s=>String(s.id)===String(selecionado));
 const legado=selecionado==="legado" && original;
 async function salvar(event){event.preventDefault();setErro("");setOcupado(true);try{
   if(dialog==="criar") {const novo=await apiFetch("/api/sensores",{method:"POST",body:JSON.stringify({nome,tipo})});setLista(v=>[...v,{id:novo.id,nome:novo.nome,endpoint:novo.endpoint,tipo:novo.tipo}]);setSelecionado(String(novo.id));setCriado(novo);}
   else if(legado){const editado=await apiFetch("/api/sensores/original",{method:"PATCH",body:JSON.stringify({nome})});setOriginal(editado);}
   else {const editado=await apiFetch(`/api/sensores/${atual.id}`,{method:"PATCH",body:JSON.stringify({nome})});setLista(v=>v.map(s=>s.id===editado.id?editado:s));}
   setDialog("");setNome("");
 }catch(e){setErro(e.message);}finally{setOcupado(false);}}
 async function excluir(){setErro("");setOcupado(true);try{
   await apiFetch(`/api/sensores/${atual.id}`,{method:"DELETE"});setLista(v=>v.filter(s=>s.id!==atual.id));setArquivados(v=>[...v,atual]);setSelecionado(original?.visivel?"legado":String(lista.find(s=>s.id!==atual.id)?.id||""));setCriado(null);setDialog("");
 }catch(e){setErro(e.message);}finally{setOcupado(false);}}
 async function restaurar(sensor){setErro("");setOcupado(true);try{const ativo=await apiFetch(`/api/sensores/${sensor.id}/restaurar`,{method:"POST"});setArquivados(v=>v.filter(s=>s.id!==sensor.id));setLista(v=>[...v,ativo]);setSelecionado(String(sensor.id));}catch(e){setErro(e.message);}finally{setOcupado(false);}}
 async function renovarChave(){setErro("");setOcupado(true);try{const nova=await apiFetch(`/api/sensores/${atual.id}/chave`,{method:"POST"});setCriado({id:nova.id,chave:nova.chave,tipo:nova.tipo});setDialog("");}catch(e){setErro(e.message);}finally{setOcupado(false);}}
 async function alternarOriginal(){setErro("");setOcupado(true);try{const editado=await apiFetch("/api/sensores/original",{method:"PATCH",body:JSON.stringify({visivel:!original.visivel})});setOriginal(editado);if(!editado.visivel)setSelecionado(String(lista[0]?.id||""));else setSelecionado("legado");setDialog("");}catch(e){setErro(e.message);}finally{setOcupado(false);}}
 return <Stack spacing={3}>
   <Stack direction={{xs:"column",sm:"row"}} justifyContent="space-between" alignItems={{sm:"center"}} gap={2}>
    <Box><Typography variant="h5" component="h1">Sensores</Typography><Typography color="text.secondary">Acompanhe seus dispositivos de temperatura e umidade do ar.</Typography></Box>
    <Stack direction="row" flexWrap="wrap" gap={1}><Button variant="contained" onClick={()=>{setNome("");setTipo("AMBIENTE");setDialog("criar");}}>Adicionar sensor</Button><Button variant="outlined" startIcon={<DeleteOutline />} onClick={()=>setDialog("lixeira")}>Lixeira{arquivados.length?` (${arquivados.length})`:""}</Button></Stack>
   </Stack>
   {erro && <Alert severity="error" onClose={()=>setErro("")}>{erro}</Alert>}
   <Card variant="outlined" sx={{p:2,minWidth:0}}><Stack direction="row" flexWrap="wrap" gap={2} alignItems="center">
    {(original?.visivel || lista.length>0) && <TextField select label="Dispositivo" value={selecionado} onChange={e=>{setSelecionado(e.target.value);setCriado(null);}} sx={{width:{xs:"100%",sm:260},maxWidth:"100%"}}>
     {original?.visivel && <MenuItem value="legado">{original.nome}</MenuItem>}{lista.map(s=><MenuItem key={s.id} value={String(s.id)}>ID {s.id} · {s.nome}</MenuItem>)}
    </TextField>}
    {(atual || legado) && <Button onClick={()=>{setNome(atual?.nome||original.nome);setDialog("renomear");}}>Editar nome</Button>}
    {atual && <><Button onClick={()=>setDialog("chave")}>Gerar nova chave</Button><Button color="error" onClick={()=>setDialog("excluir")}>Excluir</Button></>}
    {legado && <Button onClick={()=>setDialog("ocultar")}>Ocultar estação original</Button>}
    {original && !original.visivel && <Button onClick={alternarOriginal} disabled={ocupado}>Mostrar estação original</Button>}
   </Stack></Card>
   <Dialog open={dialog==="lixeira"} onClose={()=>setDialog("")} fullWidth maxWidth="sm"><DialogTitle>Lixeira de sensores</DialogTitle><DialogContent><Stack gap={1}>{arquivados.length?arquivados.map(s=><Stack key={s.id} direction="row" alignItems="center" justifyContent="space-between" gap={2}><Typography>{s.nome}</Typography><Button size="small" onClick={()=>restaurar(s)} disabled={ocupado}>Restaurar</Button></Stack>):<Typography color="text.secondary">Nenhum sensor excluído.</Typography>}</Stack></DialogContent><DialogActions><Button onClick={()=>setDialog("")}>Fechar</Button></DialogActions></Dialog>
   {criado && selecionado===String(criado.id) && <Alert severity="success" onClose={()=>setCriado(null)}><Typography fontWeight={600}>Chave disponível agora. Copie e guarde; ela não pode ser recuperada depois.</Typography>{criado.endpoint && <Typography sx={{overflowWrap:"anywhere"}}>POST {urlBase}{criado.endpoint}</Typography>}<Typography sx={{overflowWrap:"anywhere"}}>Cabeçalho X-Sensor-Key: <code>{criado.chave}</code></Typography><Typography sx={{overflowWrap:"anywhere"}}>JSON: {criado.tipo==="PLUVIOMETRO"?'{"chuva_intervalo_mm":2.5,"chuva_total_mm":15.0}':criado.tipo==="VENTO"?'{"velocidade_vento_ms":4.2}':'{"temperatura":24.0,"umidade":40.0}'}</Typography></Alert>}
   {(atual || legado) ? <SensoresIot key={selecionado} sensorId={atual?.id ?? null} sensorType={atual?.tipo||"AMBIENTE"} displayName={legado?original.nome:null} /> : <Alert severity="info">Adicione um sensor para começar.</Alert>}
   <Dialog open={dialog==="criar"||dialog==="renomear"} onClose={()=>!ocupado&&setDialog("")} fullWidth maxWidth="xs"><Box component="form" onSubmit={salvar}><DialogTitle>{dialog==="criar"?"Adicionar sensor":"Editar nome do sensor"}</DialogTitle><DialogContent><Stack gap={2} sx={{mt:1}}><TextField autoFocus fullWidth required label="Nome do sensor" value={nome} onChange={e=>setNome(e.target.value)} slotProps={{htmlInput:{maxLength:80}}} />{dialog==="criar"&&<TextField select fullWidth label="Tipo de sensor" value={tipo} onChange={e=>setTipo(e.target.value)}><MenuItem value="AMBIENTE">Temperatura e umidade</MenuItem><MenuItem value="PLUVIOMETRO">Pluviômetro</MenuItem><MenuItem value="VENTO">Velocidade do vento</MenuItem></TextField>}{dialog==="renomear"&&atual&&<Typography variant="body2" sx={{overflowWrap:"anywhere"}}>Endpoint: <code>{urlBase}{atual.endpoint}</code></Typography>}</Stack></DialogContent><DialogActions><Button onClick={()=>setDialog("")} disabled={ocupado}>Cancelar</Button><Button type="submit" variant="contained" disabled={ocupado}>{dialog==="criar"?"Criar sensor":"Salvar nome"}</Button></DialogActions></Box></Dialog>
   <Dialog open={dialog==="excluir"||dialog==="ocultar"} onClose={()=>!ocupado&&setDialog("")}><DialogTitle>{dialog==="excluir"?"Excluir sensor?":"Ocultar estação original?"}</DialogTitle><DialogContent><DialogContentText>{dialog==="excluir"?`O sensor ${atual?.nome||""} sairá da lista e deixará de receber leituras. O histórico será preservado; você poderá restaurá-lo.`:"A estação original sairá da lista, mas suas leituras continuarão guardadas na API IoT. Você poderá mostrá-la novamente."}</DialogContentText></DialogContent><DialogActions><Button onClick={()=>setDialog("")} disabled={ocupado}>Cancelar</Button><Button color={dialog==="excluir"?"error":"primary"} variant="contained" onClick={dialog==="excluir"?excluir:alternarOriginal} disabled={ocupado}>{dialog==="excluir"?"Excluir sensor":"Ocultar estação"}</Button></DialogActions></Dialog>
   <Dialog open={dialog==="chave"} onClose={()=>!ocupado&&setDialog("")}><DialogTitle>Gerar nova chave?</DialogTitle><DialogContent><DialogContentText>A chave atual deixará de funcionar imediatamente. Atualize o ESP32 ou o túnel com a nova chave, que será mostrada uma única vez.</DialogContentText></DialogContent><DialogActions><Button onClick={()=>setDialog("")} disabled={ocupado}>Cancelar</Button><Button variant="contained" onClick={renovarChave} disabled={ocupado}>Gerar chave</Button></DialogActions></Dialog>
 </Stack>;
}
