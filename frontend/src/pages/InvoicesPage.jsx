import { useEffect, useState } from "react";
import { downloadInvoice, invoiceService } from "../services/mainServices";
import { listData, errorMessage } from "../services/api";
import DataTable from "../components/DataTable";

export default function InvoicesPage() {
  const [rows, setRows] = useState([]); const [error, setError] = useState("");
  useEffect(()=>{ invoiceService.list().then(d=>setRows(listData(d))).catch(e=>setError(errorMessage(e))); },[]);
  const actions = row => <button className="soft" onClick={async()=>{ const blob=await downloadInvoice(row.id); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download=`factura_${row.id}.pdf`; a.click();}}>Descargar</button>;
  return <section className="page"><h1>Facturas</h1>{error&&<div className="alert">{error}</div>}<DataTable rows={rows} columns={["id","pedido","numero","monto_total","impuesto","estado","fecha_emision"]} actions={actions}/></section>;
}
