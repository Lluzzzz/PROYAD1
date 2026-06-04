import { Edit, Trash2 } from "lucide-react";

function DataTable({ columns, rows, onEdit, onDelete, emptyText }) {
  return (
    <div className="table-card">
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key}>{column.label}</th>
              ))}
              {(onEdit || onDelete) && <th>Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="empty-cell">
                  {emptyText || "No existen registros"}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id}>
                  {columns.map((column) => (
                    <td key={column.key}>{column.render ? column.render(row) : row[column.key] ?? "-"}</td>
                  ))}
                  {(onEdit || onDelete) && (
                    <td>
                      <div className="table-actions">
                        {onEdit && (
                          <button className="icon-button edit" type="button" onClick={() => onEdit(row)}>
                            <Edit size={16} />
                          </button>
                        )}
                        {onDelete && (
                          <button className="icon-button delete" type="button" onClick={() => onDelete(row)}>
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DataTable;
