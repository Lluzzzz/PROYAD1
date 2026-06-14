import { useEffect, useState } from "react";
import { analytics } from "../services/analyticsService";
import { errorMessage } from "../services/api";

export default function PanelPage() {
  const [data, setData] = useState({});
  const [error, setError] = useState("");
  useEffect(() => { analytics.summary().then(setData).catch(e => setError(errorMessage(e))); }, []);
  const cards = ["total_clientes", "total_usuarios", "total_productos", "total_pedidos", "total_ventas", "pagos_aprobados", "envios_entregados", "total_facturas", "total_devoluciones", "total_reembolsos", "productos_stock_bajo"];
  return <section className="page"><h1>Panel</h1>{error && <div className="alert">{error}</div>}<div className="kpiGrid">{cards.map(k => <div className="kpi" key={k}><span>{k.replaceAll("_", " ")}</span><strong>{data[k] ?? 0}</strong></div>)}</div></section>;
}
