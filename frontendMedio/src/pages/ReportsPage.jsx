import { useState } from "react";
import { downloadReport } from "../services/mainServices";

const types = ["summary","loyal_customers","best_selling_products","most_returned_products","sales_by_month","orders_by_status","payments_by_status","shippings_by_status","returns_by_status","refunds_by_status","shipping_incidents","low_stock_products"];
export default function ReportsPage() {
  const [type, setType] = useState("summary");
  const save = async (format) => {
    const blob = await downloadReport(format, type);
    const ext = format === "excel" ? "xlsx" : format;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `reporte_${type}.${ext}`; a.click(); URL.revokeObjectURL(url);
  };
  return <section className="page"><h1>Reportes</h1><div className="formCard"><label>Tipo<select value={type} onChange={e=>setType(e.target.value)}>{types.map(t=><option key={t}>{t}</option>)}</select></label><button className="primary" onClick={()=>save("pdf")}>PDF</button><button className="primary" onClick={()=>save("excel")}>Excel</button><button className="primary" onClick={()=>save("csv")}>CSV</button></div></section>;
}
