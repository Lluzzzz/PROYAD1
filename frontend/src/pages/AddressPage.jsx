import CrudPage from "../components/CrudPage.jsx";
import { addressService } from "../services/orderService";
import { getCurrentRole } from "../services/authService";

function AddressPage() {
  const rol = getCurrentRole();
  return (
    <CrudPage
      title="Direcciones"
      subtitle="Direcciones de entrega"
      service={addressService}
      initialForm={{ pais: "", ciudad: "", direccion: "", codigo_postal: "", telefono: "", estado: true }}
      required={["pais", "ciudad", "direccion", "telefono"]}
      canDelete={rol === "ADMIN" || rol === "CLIENTE"}
      columns={[
        { key: "id", label: "ID" },
        { key: "pais", label: "Pais" },
        { key: "ciudad", label: "Ciudad" },
        { key: "direccion", label: "Direccion" },
        { key: "telefono", label: "Telefono" },
        { key: "estado", label: "Estado", render: (row) => row.estado ? "Activo" : "Inactivo" }
      ]}
      fields={[
        { name: "pais", label: "Pais" },
        { name: "ciudad", label: "Ciudad" },
        { name: "direccion", label: "Direccion" },
        { name: "codigo_postal", label: "Codigo postal" },
        { name: "telefono", label: "Telefono" }
      ]}
    />
  );
}

export default AddressPage;
