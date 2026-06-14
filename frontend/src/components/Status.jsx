export function Loading({ text = "Cargando" }) { return <div className="status">{text}...</div>; }
export function Alert({ message }) { return message ? <div className="alert">{message}</div> : null; }
