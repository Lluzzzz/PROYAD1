import { useEffect, useState } from "react";
import { shippingService, shippingIncidentService } from "../services/mainServices";
import { listData, errorMessage } from "../services/api";
import DataTable from "../components/DataTable";

const states = ["SIN_GUIA","GUIA_GENERADA","RECOGIDO_POR_OPERADOR","EN_TRANSITO","EN_ADUANA","RETENIDO","EN_REPARTO","ENTREGADO","NO_ENTREGADO","DEVUELTO"];
const incidentTypes = ["PAQUETE_RETENIDO","DIRECCION_INCORRECTA","DEMORA_OPERADOR","PRODUCTO_DANADO","CLIENTE_AUSENTE","PEDIDO_DEVUELTO"];
export default function ShippingPage({ incidentsOnly=false }) {
  const [rows,setRows]=useState([]); const [error,setError]=useState(""); const [form,setForm]=useState({});
  const service = incidentsOnly ? shippingIncidentService : shippingService;
  const load=()=>service.list().then(d=>setRows(listData(d))).catch(e=>setError(errorMessage(e)));
  useEffect(()=>{load();},[incidentsOnly]);
  const actions = row => incidentsOnly ? <button className="soft" onClick={()=>service.action(row.id,"resolve").then(load)}>Resolver</button> : <><select onChange={e=>setForm({...form,[row.id]:e.target.value})}><option>Estado</option>{states.map(s=><option key={s}>{s}</option>)}</select><button className="soft" onClick={()=>service.action(row.id,"change-status",{estado:form[row.id]||"EN_TRANSITO"}).then(load)}>Cambiar</button><button className="soft" onClick={()=>service.action(row.id,"add-incident",{tipo:incidentTypes[0],descripcion:"Incidencia registrada"}).then(load)}>Incidencia</button></>;
  const columns = incidentsOnly ? ["id","tracking","tipo","descripcion","resuelta","fecha_creacion"] : ["id","pedido","cliente","operador","tracking","estado","ubicacion_actual","fecha_estimada_entrega"];
  return <section className="page"><h1>{incidentsOnly?"Incidencias logisticas":"Envios"}</h1>{error&&<div className="alert">{error}</div>}<DataTable rows={rows} columns={columns} actions={actions}/></section>;
}
