import { createContext, useContext, useState } from "react";
import { AlertTriangle, CheckCircle, Info, X, XCircle } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);

  function notify(type, message) {
    const id = Date.now() + Math.random();
    setItems((current) => [...current, { id, type, message }]);
    setTimeout(() => {
      setItems((current) => current.filter((item) => item.id !== id));
    }, 4200);
  }

  function remove(id) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  const iconMap = {
    success: <CheckCircle size={20} />,
    error: <XCircle size={20} />,
    warning: <AlertTriangle size={20} />,
    info: <Info size={20} />
  };

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="toast-wrapper">
        {items.map((item) => (
          <div key={item.id} className={`toast toast-${item.type}`}>
            <div>{iconMap[item.type] || iconMap.info}</div>
            <p>{item.message}</p>
            <button type="button" onClick={() => remove(item.id)}>
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
