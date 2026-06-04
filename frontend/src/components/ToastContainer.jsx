import { AlertTriangle, CheckCircle, Info, X, XCircle } from "lucide-react";

function ToastContainer({ items, onRemove }) {
  const iconMap = {
    success: <CheckCircle size={20} />,
    error: <XCircle size={20} />,
    warning: <AlertTriangle size={20} />,
    info: <Info size={20} />
  };

  return (
    <div className="toast-wrapper">
      {items.map((item) => (
        <div key={item.id} className={`toast toast-${item.type}`}>
          <div className="toast-icon">{iconMap[item.type] || iconMap.info}</div>
          <p>{item.message}</p>
          <button className="toast-close" type="button" onClick={() => onRemove(item.id)}>
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}

export default ToastContainer;
