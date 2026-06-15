import { useEffect, useState } from "react";
import { returnService } from "../services/mainServices";
import { listData, errorMessage } from "../services/api";
import DataTable from "../components/DataTable";
import FormCard from "../components/FormCard";
import { getRole, getUser } from "../services/authService";

export default function ReturnsPage() {
  const [rows,setRows]=useState([]); const [error,setError]=useState("");
  const role = getRole(getUser());
  const load=()=>returnService.list().then(d=>setRows(listData(d))).catch(e=>setError(errorMessage(e)));
  useEffect(()=>{load();},[]);
  const create = async (data) => { try { await returnService.create(data); await load(); } catch(e){ setError(errorMessage(e)); } };
  const actions = row => role === "ADMIN" ? <><button className="soft" onClick={()=>returnService.action(row.id,"review").then(load)}>Revision</button><button className="soft" onClick={()=>returnService.action(row.id,"approve").then(load)}>Aprobar</button><button className="danger" onClick={()=>returnService.action(row.id,"reject").then(load)}>Rechazar</button><button className="soft" onClick={()=>returnService.action(row.id,"receive-product").then(load)}>Recibir</button><button className="soft" onClick={()=>returnService.action(row.id,"create-refund").then(load)}>Reembolso</button><button className="soft" onClick={()=>returnService.action(row.id,"close").then(load)}>Cerrar</button></> : null;
  return <section className="page"><h1>Devoluciones</h1>{error&&<div className="alert">{error}</div>}{role==="CLIENTE" && <FormCard fields={["pedido","detalle","cantidad","motivo"]} onSubmit={create}/>}<DataTable rows={rows} columns={["id","cliente_correo","pedido","producto_nombre","cantidad","motivo","estado","monto_estimado"]} actions={actions}/></section>;
}
