import CrudPage from "../components/CrudPage";
import { addressService, orderService, paymentService, notificationService, auditService } from "../services/mainServices";

export function AddressesPage(){return <CrudPage title="Direcciones" service={addressService} fields={["pais","ciudad","direccion","codigo_postal","telefono"]} columns={["id","pais","ciudad","direccion","telefono","estado"]}/>}
export function OrdersPage(){return <CrudPage title="Pedidos" service={orderService} fields={["direccion","moneda","regla_envio"]} columns={["id","usuario_correo","moneda_codigo","subtotal","costo_envio","impuesto","total","estado"]}/>}
export function PaymentsPage(){return <CrudPage title="Pagos" service={paymentService} fields={["pedido","metodo","monto","moneda","token_transaccion"]} columns={["id","pedido","metodo","monto","moneda","estado","fecha_pago"]}/>}
export function NotificationsPage(){return <CrudPage title="Notificaciones" service={notificationService} fields={["tipo","titulo","mensaje"]} columns={["id","tipo","titulo","mensaje","leido","fecha_creacion"]}/>}
export function AuditsPage(){return <CrudPage title="Auditoria" service={auditService} fields={["tabla","accion","descripcion"]} columns={["id","usuario_correo","tabla","accion","descripcion","fecha"]}/>}
