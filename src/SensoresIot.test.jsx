import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import SensoresIot from "./pages/SensoresIot";
import { consultarSensores } from "./services/sensoresIot";
import { menuGroups } from "./components/Menu";

jest.mock("./services/sensoresIot", () => ({ consultarSensores: jest.fn(), exportarSensores: jest.fn() }));

function fixture(overrides = {}) {
  const stamp = new Date().toISOString();
  const row = { id: 1, temperatura: 24, umidade: 40, recebido_em: stamp };
  return { estacao: "Estação 01", gerado_em: stamp, inicio: new Date(Date.now() - 86400000).toISOString(), horas: 24,
    ultima: row, resumo: { total: 1, temperatura: { minima: 24, media: 24, maxima: 24 }, umidade: { minima: 40, media: 40, maxima: 40 } },
    registros: [row], pontos: [{ ...row, amostras: 1 }], pagina: 0, paginas: 1, ...overrides };
}
beforeEach(() => jest.clearAllMocks());

test("acrescenta sensores ao menu e preserva os destinos existentes", () => {
  const destinations = menuGroups.flatMap(group => group.items.map(item => item.to));
  expect(destinations).toEqual(expect.arrayContaining(["dashboard", "cadterreno", "agricultores", "cultivos", "agrotoxicos", "fertilizantes", "sementes", "aplicacoes", "colheitas", "analises", "exportar", "configuracoes", "sensores-iot"]));
  expect(destinations.filter(path => path === "sensores-iot")).toHaveLength(1);
});

test("exibe valores reais, historico e estado de recebimento", async () => {
  consultarSensores.mockResolvedValue(fixture());
  render(<SensoresIot />);
  expect(await screen.findByText("Recebendo leituras")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Leituras do dispositivo" })).toBeInTheDocument();
  expect(screen.getAllByText("24,0").length).toBeGreaterThan(0);
  expect(screen.getByRole("table", { name: "Leituras dos sensores" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Exportar CSV" })).toBeEnabled();
});

test("filtra periodo e troca medida sem alterar dados", async () => {
  consultarSensores.mockImplementation(async horas => fixture({ horas }));
  render(<SensoresIot />);
  await screen.findByText("Recebendo leituras");
  fireEvent.click(screen.getByRole("button", { name: "7 dias" }));
  await waitFor(() => expect(consultarSensores).toHaveBeenLastCalledWith(168, 0, expect.anything(), null));
  fireEvent.click(screen.getByRole("button", { name: "Umidade", exact: true }));
  expect(screen.getByRole("img", { name: /Histórico de umidade/ })).toBeInTheDocument();
});

test("uma consulta recente nao transforma leitura antiga em leitura ao vivo", async () => {
  consultarSensores.mockResolvedValue(fixture({ ultima: { temperatura: 20, umidade: 50, recebido_em: new Date(Date.now() - 120000).toISOString() } }));
  render(<SensoresIot />);
  expect(await screen.findByText("Sem envio recente")).toBeInTheDocument();
  expect(screen.queryByText("Recebendo leituras")).not.toBeInTheDocument();
});

test("conta sem estacao nao recebe valores ou controles de exportacao", async () => {
  consultarSensores.mockRejectedValue(Object.assign(new Error("Nenhuma estação vinculada."), { status: 404 }));
  render(<SensoresIot />);
  expect(await screen.findByText("Nenhuma estação vinculada.")).toBeInTheDocument();
  expect(screen.queryByRole("table")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Exportar CSV" })).not.toBeInTheDocument();
});

test("falha da estacao mostra erro recuperavel na propria aba", async () => {
  consultarSensores.mockRejectedValue(new Error("Serviço de sensores indisponível."));
  render(<SensoresIot />);
  expect(await screen.findByText("Serviço de sensores indisponível.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Atualizar" })).toBeEnabled();
  expect(screen.getByRole("button", { name: "Exportar CSV" })).toBeDisabled();
});

test("pluviometro mostra chuva no intervalo e total acumulado", async () => {
  const stamp = new Date().toISOString();
  const row = { id: 2, chuva_intervalo_mm: 2.5, chuva_total_mm: 15, recebido_em: stamp };
  consultarSensores.mockResolvedValue(fixture({ ultima: row, registros: [row], pontos: [{ ...row, amostras: 1 }],
    resumo: { total: 1, chuva_intervalo_mm: { minima: 2.5, media: 2.5, maxima: 2.5 }, chuva_total_mm: { minima: 15, media: 15, maxima: 15 } } }));
  render(<SensoresIot sensorId={2} sensorType="PLUVIOMETRO" />);
  expect(await screen.findByText("Recebendo leituras")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Chuva acumulada" })).toBeInTheDocument();
  expect(screen.getByRole("img", { name: /Histórico de chuva no intervalo/ })).toBeInTheDocument();
  expect(screen.queryByText("Temperatura", { exact: true })).not.toBeInTheDocument();
});
