import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Sensores from "./pages/Sensores";
import { apiFetch } from "./services/api";

jest.mock("./services/api", () => ({ apiFetch: jest.fn() }));
jest.mock("./pages/SensoresIot", () => () => <div>Painel do sensor</div>);

test("sensores excluidos ficam apenas na lixeira e nome pode ser editado", async () => {
  apiFetch.mockImplementation(path => {
    if (path === "/api/sensores") return Promise.resolve([{ id: 5, nome: "Estufa", endpoint: "/api/sensores/5/leituras", tipo: "AMBIENTE" }]);
    if (path === "/api/sensores/original") return Promise.resolve(null);
    if (path === "/api/sensores/arquivados") return Promise.resolve([{ id: 3, nome: "Antigo", endpoint: "/api/sensores/3/leituras", tipo: "VENTO" }]);
    return Promise.reject(new Error(`Rota inesperada: ${path}`));
  });
  render(<Sensores />);
  expect(await screen.findByText("Painel do sensor")).toBeInTheDocument();
  expect(screen.queryByText("Antigo")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Lixeira/ }));
  expect(screen.getByText("Antigo")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
  await waitFor(() => expect(screen.queryByRole("dialog", { name: "Lixeira de sensores" })).not.toBeInTheDocument());
  fireEvent.click(screen.getByRole("button", { name: "Editar nome" }));
  expect(screen.getByRole("dialog", { name: "Editar nome do sensor" })).toBeInTheDocument();
});
