import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Register from "./pages/Register";
import EditModal from "./components/EditModal";
import UniversalTable from "./components/UniversalTable";
import GerenciarAcessos from "./components/GerenciarAcessos";
import CadastroPage from "./components/CadastroPage";
import { sementes } from "./pages/cadastros";
import { apiFetch } from "./services/api";
jest.mock("./services/api", () => ({ apiFetch: jest.fn() }));
beforeEach(() => jest.clearAllMocks());

test("cadastro abre pelo botão, mantém dados no erro e fecha após salvar atualizando a tabela", async () => {
  let rows = [];
  let attempts = 0;
  apiFetch.mockImplementation(async (_, options) => {
    if (options?.method === "POST") {
      attempts += 1;
      if (attempts === 1) throw new Error("Falha temporária ao salvar.");
      const item = { id: 20, ...JSON.parse(options.body) };
      rows = [item];
      return item;
    }
    return rows;
  });
  render(<MemoryRouter><CadastroPage config={sementes} /></MemoryRouter>);
  const newButton = screen.getByRole("button", { name: "Nova semente" });
  await waitFor(() => expect(newButton).toBeEnabled());
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.queryByLabelText(/^Nome/)).not.toBeInTheDocument();
  fireEvent.click(newButton);
  expect(await screen.findByRole("dialog", { name: "Cadastro de Semente" })).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(/^Nome/), { target: { value: "Soja teste modal" } });
  fireEvent.submit(screen.getByRole("button", { name: "Cadastrar Semente" }).closest("form"));
  expect(await screen.findByText("Falha temporária ao salvar.")).toBeInTheDocument();
  expect(screen.getByLabelText(/^Nome/)).toHaveValue("Soja teste modal");
  fireEvent.submit(screen.getByRole("button", { name: "Cadastrar Semente" }).closest("form"));
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  expect(await screen.findByText("Soja teste modal")).toBeInTheDocument();
  expect(screen.getByText("Registro salvo com sucesso.")).toBeInTheDocument();
  fireEvent.click(newButton);
  expect(await screen.findByLabelText(/^Nome/)).toHaveValue("");
  fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  expect(attempts).toBe(2);
});

test("cadastro não envia senhas diferentes ao servidor", async () => {
  render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText(/^Nome completo/), {
    target: { value: "Ana Teste" },
  });
  fireEvent.change(screen.getByLabelText(/^E-mail/), {
    target: { value: "ana@example.test" },
  });
  fireEvent.change(screen.getByLabelText(/^Senha/), {
    target: { value: "SenhaTeste123!" },
  });
  fireEvent.change(screen.getByLabelText(/^Confirmar senha/), {
    target: { value: "OutraSenha123!" },
  });
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.submit(
    screen.getByRole("button", { name: "Ativar minha conta" }).closest("form"),
  );
  expect(
    await screen.findByText("As senhas precisam ser iguais."),
  ).toBeInTheDocument();
  expect(apiFetch).not.toHaveBeenCalled();
});

test("edição envia somente campos configurados e preserva formulário se o servidor falhar", async () => {
  apiFetch.mockRejectedValueOnce(new Error("Registro possui vínculo."));
  const saved = jest.fn();
  const close = jest.fn();
  const fields = [
    { field: "nome", label: "Nome", required: true },
    { field: "area", label: "Área", type: "number" },
  ];
  render(
    <EditModal
      open
      item={{ id: 7, nome: "Anterior", area: 20, usuario: { id: 99 } }}
      fields={fields}
      url="/api/teste"
      onSaved={saved}
      onClose={close}
    />,
  );
  fireEvent.change(screen.getByLabelText(/^Nome/), {
    target: { value: "Nome editado" },
  });
  fireEvent.change(screen.getByLabelText(/^Área/), { target: { value: "30" } });
  fireEvent.submit(
    screen.getByRole("button", { name: "Salvar alterações" }).closest("form"),
  );
  expect(
    await screen.findByText("Registro possui vínculo."),
  ).toBeInTheDocument();
  expect(apiFetch).toHaveBeenCalledWith("/api/teste/7", {
    method: "PUT",
    body: JSON.stringify({ nome: "Nome editado", area: 30 }),
  });
  expect(screen.getByLabelText(/^Nome/)).toHaveValue("Nome editado");
  expect(close).not.toHaveBeenCalled();
  expect(saved).not.toHaveBeenCalled();
});

test("paginação volta à página válida após exclusão do último registro da página", async () => {
  const columns = [{ field: "nome", headerName: "Nome" }];
  const rows = Array.from({ length: 6 }, (_, id) => ({
    id,
    nome: `Terreno ${id}`,
  }));
  const { rerender } = render(<UniversalTable data={rows} columns={columns} />);
  fireEvent.click(screen.getByRole("button", { name: "Go to next page" }));
  expect(screen.getByText("Terreno 5")).toBeInTheDocument();
  rerender(<UniversalTable data={rows.slice(0, 5)} columns={columns} />);
  await waitFor(() =>
    expect(screen.getByText("Terreno 0")).toBeInTheDocument(),
  );
  expect(
    screen.queryByText("Nenhum registro por aqui"),
  ).not.toBeInTheDocument();
});

test("ativação envia o código e deixa o perfil sob controle do servidor", async () => {
  apiFetch.mockResolvedValueOnce({ id: 1 });
  render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText(/^Nome completo/), {
    target: { value: "Ana Teste" },
  });
  fireEvent.change(screen.getByLabelText(/^E-mail/), {
    target: { value: "ana@example.test" },
  });
  fireEvent.change(screen.getByLabelText(/^Código de acesso/), {
    target: { value: "a".repeat(43) },
  });
  fireEvent.change(screen.getByLabelText(/^Senha/), {
    target: { value: "SenhaTeste123!" },
  });
  fireEvent.change(screen.getByLabelText(/^Confirmar senha/), {
    target: { value: "SenhaTeste123!" },
  });
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.submit(
    screen.getByRole("button", { name: "Ativar minha conta" }).closest("form"),
  );
  expect(await screen.findByText(/Sua conta foi criada/)).toBeInTheDocument();
  const body = JSON.parse(apiFetch.mock.calls[0][1].body);
  expect(body.codigoAcesso).toBe("a".repeat(43));
  expect(body.perfil).toBeUndefined();
});

test("usuário comum não recebe a interface de administração", async () => {
  apiFetch.mockResolvedValueOnce({ gerenciar: false });
  render(<GerenciarAcessos />);
  await waitFor(() => expect(apiFetch).toHaveBeenCalledTimes(1));
  expect(screen.queryByText("Códigos de acesso")).not.toBeInTheDocument();
});

test("cadastro na página salva e limpa o formulário sem abrir modal", async () => {
  apiFetch.mockResolvedValueOnce({ id: 10, nome: "Semente teste" });
  const saved = jest.fn();
  render(<EditModal inline open title="Cadastro de Semente" fields={[{ field: "nome", label: "Nome", required: true }]} url="/api/sementes" onSaved={saved} submitLabel="Cadastrar Semente" />);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(/^Nome/), { target: { value: "Semente teste" } });
  fireEvent.submit(screen.getByRole("button", { name: "Cadastrar Semente" }).closest("form"));
  await waitFor(() => expect(saved).toHaveBeenCalledWith({ id: 10, nome: "Semente teste" }));
  expect(apiFetch).toHaveBeenCalledWith("/api/sementes", { method: "POST", body: JSON.stringify({ nome: "Semente teste" }) });
  expect(screen.getByLabelText(/^Nome/)).toHaveValue("");
  expect(screen.getByRole("heading", { name: "Cadastro de Semente" })).toBeInTheDocument();
});

test("administrador gera código e confirma sua revogação", async () => {
  const convite = {
    id: 9,
    email: "ana@example.test",
    perfil: "AGRICULTOR",
    expiraEm: "2099-01-01T00:00:00Z",
  };
  apiFetch
    .mockResolvedValueOnce({ gerenciar: true })
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce({ convite, codigo: "a".repeat(43) })
    .mockResolvedValueOnce(null);
  render(<GerenciarAcessos />);
  fireEvent.change(await screen.findByLabelText(/^E-mail do convidado/), {
    target: { value: convite.email },
  });
  await waitFor(() => expect(apiFetch).toHaveBeenCalledTimes(2));
  fireEvent.submit(
    screen.getByRole("button", { name: "Gerar código" }).closest("form"),
  );
  expect(await screen.findByLabelText("Código gerado")).toHaveValue(
    "a".repeat(43),
  );
  expect(apiFetch).toHaveBeenCalledWith("/api/convites", {
    method: "POST",
    body: JSON.stringify({
      email: convite.email,
      perfil: "AGRICULTOR",
      dias: 7,
    }),
  });
  fireEvent.click(
    screen.getByRole("button", { name: `Revogar código de ${convite.email}` }),
  );
  expect(apiFetch).toHaveBeenCalledTimes(3);
  fireEvent.click(screen.getByRole("button", { name: "Confirmar revogação" }));
  expect(await screen.findByText("Revogado")).toBeInTheDocument();
  expect(screen.queryByLabelText("Código gerado")).not.toBeInTheDocument();
});
