import { createContext, useContext, useState } from "react";
import ToastContainer from "../components/ToastContainer.jsx";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [items, setItems] = useState([]);

  function notify(type, message) {
    const id = Date.now() + Math.random();

    setItems((current) => [
      ...current,
      {
        id,
        type,
        message
      }
    ]);

    setTimeout(() => {
      setItems((current) => current.filter((item) => item.id !== id));
    }, 4200);
  }

  function remove(id) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}
      <ToastContainer items={items} onRemove={remove} />
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  return useContext(NotificationContext);
}
