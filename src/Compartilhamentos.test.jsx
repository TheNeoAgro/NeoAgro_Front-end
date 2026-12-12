import { render, screen, fireEvent, waitFor, within, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CompartilhamentosEnviados, CompartilhamentosRecebidos } from "./components/Compartilhamentos";
import { apiFetch } from "./services/api";
jest.mock("./services/api", () => ({ apiFetch: jest.fn() }));
beforeEach(() => jest.resetAllMocks());
const grant = (id, nome, permissao = "CONSULTAR") => ({ id, agricultor: { id, nome, email: `${nome}@example.test` }, agronomo: { nome: "Técnico", email: "tecnico@example.test" }, modulos: ["colheitas"], terrenos: [1], todosTerrenos: false, permissao, inicioRegistros: "2026-01-01", fimRegistros: "2026-12-31", expiraEm: "2099-12-31T23:59:00Z", status: "ATIVO" });
async function select(label, option) {
  fireEvent.mouseDown(screen.getByLabelText(label));
  const choice = await screen.findByRole("option", { name: option });
  await act(async () => { fireEvent.click(choice); });
}
test("compartilhamento exige revisão e envia período separado da validade", async () => {
  apiFetch.mockImplementation(async (url, options) => {
    if (url === "/api/terrenos") return [{ id: 1, apelido: "Norte" }];
    if (!options) return [];
    return { ...grant(1, "Ana"), ...JSON.parse(options.body) };
  });
  render(<CompartilhamentosEnviados />);
  await waitFor(() => expect(screen.getByRole("button", { name: "Revisar compartilhamento" })).toBeEnabled());
  fireEvent.change(screen.getByLabelText(/^E-mail do agrônomo/), { target: { value: "tecnico@example.test" } });
  fireEvent.click(screen.getByLabelText("Colheitas"));
  fireEvent.click(screen.getByLabelText("Todos os terrenos, incluindo os que eu cadastrar depois"));
  fireEvent.change(screen.getByLabelText("Registros a partir de"), { target: { value: "2026-01-01" } });
  fireEvent.change(screen.getByLabelText("Registros até"), { target: { value: "2026-12-31" } });
  fireEvent.change(screen.getByLabelText(/^Acesso válido até/), { target: { value: "2099-12-31T12:00" } });
  fireEvent.submit(screen.getByRole("button", { name: "Revisar compartilhamento" }).closest("form"));
  const dialog = await screen.findByRole("dialog");
  expect(apiFetch.mock.calls.filter(([, o]) => o?.method === "POST")).toHaveLength(0);
  fireEvent.click(within(dialog).getByRole("button", { name: "Confirmar compartilhamento" }));
  expect(await screen.findByText(/Compartilhamento criado/)).toBeInTheDocument();
  const body = JSON.parse(apiFetch.mock.calls.find(([, o]) => o?.method === "POST")[1].body);
  expect(body).toMatchObject({ modulos: ["colheitas"], permissao: "CONSULTAR", inicioRegistros: "2026-01-01", fimRegistros: "2026-12-31", todosTerrenos: true, terrenos: [] });
  expect(body.expiraEm).toBe(new Date("2099-12-31T12:00").toISOString());
});
test("troca de agricultor limpa dados anteriores e consulta não oferece edição", async () => {
  apiFetch.mockImplementation(async (url) => {
    if (url.endsWith("/recebidos")) return [grant(1, "Ana"), grant(2, "Bruno")];
    if (url.includes("/1/dados/")) return [{ id: 10, plantacao: { tipoCultivo: "Soja de Ana" }, dataColheita: "2026-05-01", quantidadeTotalColhida: 200 }];
    return [];
  });
  render(<MemoryRouter><CompartilhamentosRecebidos /></MemoryRouter>);
  await screen.findByLabelText("Agricultor / compartilhamento");
  await select("Agricultor / compartilhamento", /Ana ·/);
  await select("Tipo de registro", "Colheitas");
  expect(await screen.findByText("Soja de Ana")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Editar/ })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Cadastrar Colheita/ })).not.toBeInTheDocument();
  await select("Agricultor / compartilhamento", /Bruno ·/);
  expect(screen.queryByText("Soja de Ana")).not.toBeInTheDocument();
  await select("Tipo de registro", "Colheitas");
  expect(await screen.findByText("Nenhum registro por aqui")).toBeInTheDocument();
  expect(apiFetch).toHaveBeenCalledWith("/api/compartilhamentos/2/dados/colheitas", expect.any(Object));
});
test("acesso de edição permite editar mas não excluir e atualização remove acesso revogado", async () => {
  apiFetch.mockImplementation(async (url) => {
    if (url.endsWith("/recebidos")) return [grant(1, "Ana", "EDITAR")];
    if (url.endsWith("/dados/colheitas")) return [{ id: 10, plantacao: { tipoCultivo: "Soja compartilhada" }, dataColheita: "2026-05-01" }];
    return [];
  });
  render(<MemoryRouter><CompartilhamentosRecebidos /></MemoryRouter>);
  await screen.findByLabelText("Agricultor / compartilhamento");
  await select("Agricultor / compartilhamento", /Ana ·/);
  await select("Tipo de registro", "Colheitas");
  expect(await screen.findByRole("button", { name: "Editar 10" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Excluir 10" })).not.toBeInTheDocument();
  apiFetch.mockResolvedValueOnce([]);
  fireEvent.click(screen.getByRole("button", { name: "Atualizar" }));
  expect(await screen.findByText(/Nenhum compartilhamento ativo/)).toBeInTheDocument();
  expect(screen.queryByText("Soja compartilhada")).not.toBeInTheDocument();
});
