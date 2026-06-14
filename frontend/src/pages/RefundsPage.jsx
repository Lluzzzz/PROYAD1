import { useEffect, useState } from "react";
import { refundService } from "../services/mainServices";
import { listData, errorMessage } from "../services/api";
import DataTable from "../components/DataTable";

export default function RefundsPage() {
  const [rows,setRows]=useState([]); const [error,setError]=useState("");
  const load=()=>refundService.list().then(d=>setRows(listData(d))).catch(e=>setError(errorMessage(e)));
  useEffect(()=>{load();},[]);
  const actions=row=><><button className="soft" onClick={()=>refundService.action(row.id,"approve").then(load)}>Aprobar</button><button className="danger" onClick={()=>refundService.action(row.id,"reject").then(load)}>Rechazar</button><button className="soft" onClick={()=>refundService.action(row.id,"process").then(load)}>Procesar</button></>;
  return <section className="page"><h1>Reembolsos</h1>{error&&<div className="alert">{error}</div>}<DataTable rows={rows} columns={["id","devolucion","pedido_id","cliente_correo","producto_nombre","monto","metodo","estado"]} actions={actions}/></section>;
}
