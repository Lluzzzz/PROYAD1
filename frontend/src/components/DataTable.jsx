import { Edit, Trash2 } from "lucide-react";

function cellValue(row, column) {
  if (column.render) return column.render(row);
  const value = row[column.key];
  if (value === true) return <span className="badge success">Activo</span>;
  if (value === false) return <span className="badge muted">Inactivo</span>;
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "object") return value.nombre || value.codigo || value.id || "-";
  return String(value);
}

function DataTable({ columns, rows, onEdit, onDelete, actions, emptyText = "No existen registros" }) {
  return (
    <div className="table-card">
      <div className="table-scroll">
        <table>
          <thead><tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}{(onEdit || onDelete || actions) && <th>Acciones</th>}</tr></thead>
          <tbody>
            {rows.length === 0 ? <tr><td className="empty-cell" colSpan={columns.length + 1}>{emptyText}</td></tr> : rows.map((row, index) => (
              <tr key={row.id || index}>
                {columns.map((column) => <td key={column.key}>{cellValue(row, column)}</td>)}
                {(onEdit || onDelete || actions) && <td><div className="table-actions">{actions ? actions(row) : null}{onEdit && <button type="button" className="icon-button edit" onClick={() => onEdit(row)}><Edit size={16} /></button>}{onDelete && <button type="button" className="icon-button delete" onClick={() => onDelete(row)}><Trash2 size={16} /></button>}</div></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DataTable;
