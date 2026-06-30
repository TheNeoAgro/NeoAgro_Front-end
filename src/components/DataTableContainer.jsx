import React from "react";
import UniversalTable from "./UniversalTable";
import useFetchTableData from "../hooks/useFetchTableData";

/**
 * Componente "ponte": busca dados de um endpoint e renderiza a UniversalTable.
 * Use este componente nas telas — não a UniversalTable diretamente,
 * a menos que você já tenha os dados em mãos (ex: vindos de outro state).
 *
 * Exemplo de uso:
 *
 * <DataTableContainer
 *   url="http://localhost:8080/api/terrenos"
 *   title="Terrenos Cadastrados"
 *   columns={[
 *     { field: "nome", headerName: "Nome" },
 *     { field: "area", headerName: "Área" },
 *     { field: "localizacao", headerName: "Localização" },
 *     { field: "status", headerName: "Status" },
 *   ]}
 *   showActions
 *   onEdit={(row) => console.log("editar", row)}
 *   onDelete={(row) => console.log("excluir", row)}
 * />
 */
export default function DataTableContainer({
  url,
  columns,
  title,
  showActions,
  onEdit,
  rowsPerPageOptions,
  fetchOptions,
  confirmOnDelete = true,
}) {
  const { data, loading, error, deleteItem, refetch } = useFetchTableData(url, fetchOptions);

  const handleDelete = async (row) => {
    if (confirmOnDelete) {
      const ok = window.confirm(`Excluir "${row.nome ?? row.id}"? Esta ação não pode ser desfeita.`);
      if (!ok) return;
    }
    await deleteItem(row.id);
  };

  return (
    <UniversalTable
      columns={columns}
      data={data}
      title={title}
      loading={loading}
      error={error}
      showActions={showActions}
      onEdit={onEdit}
      onDelete={handleDelete}
      rowsPerPageOptions={rowsPerPageOptions}
    />
  );
}