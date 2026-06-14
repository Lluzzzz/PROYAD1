export default function DataTable({ rows = [], columns = [], onEdit, onDelete, actions }) {
  return (
    <div className="tableWrap">
      <table>
        <thead>
          <tr>
            {columns.map((col) => <th key={col}>{col.replaceAll("_", " ")}</th>)}
            {(onEdit || onDelete || actions) && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={columns.length + 1} className="empty">No existen registros</td></tr>}
          {rows.map((row) => (
            <tr key={row.id || JSON.stringify(row)}>
              {columns.map((col) => <td key={col}>{format(row[col])}</td>)}
              {(onEdit || onDelete || actions) && (
                <td className="actions">
                  {actions?.(row)}
                  {onEdit && <button className="soft" onClick={() => onEdit(row)}>Editar</button>}
                  {onDelete && <button className="danger" onClick={() => onDelete(row)}>Eliminar</button>}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function format(value) {
  if (value === null || value === undefined) return "-";
  if (typeof value === "boolean") return value ? "Activo" : "Inactivo";
  if (typeof value === "object") return value.nombre || value.codigo || value.id || JSON.stringify(value);
  return String(value);
}
