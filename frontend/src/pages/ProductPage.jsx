import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import FormField from "../components/FormField.jsx";
import ConfirmBox from "../components/ConfirmBox.jsx";
import { categoryService, productService } from "../services/catalogService";
import { getErrorMessage } from "../services/errorService";
import { useNotification } from "../context/NotificationContext";
import { getCurrentRole } from "../services/authService";
import { isPositiveNumber, isZeroOrPositiveNumber, validateRequiredFields } from "../utils/validators";
import { formatMoney, normalizeList } from "../utils/formatters";

function ProductPage() {
  const { notify } = useNotification();
  const rol = getCurrentRole();
  const canManage = rol === "ADMIN";
  const [rows, setRows] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ categoria: "", sku: "", nombre: "", descripcion: "", precio_base: "", stock: "", peso: "", estado: true });
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  async function loadData() {
    try {
      const [productsData, categoriesData] = await Promise.all([productService.list(), categoryService.list()]);
      setRows(normalizeList(productsData));
      setCategories(normalizeList(categoriesData));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm({ categoria: "", sku: "", nombre: "", descripcion: "", precio_base: "", stock: "", peso: "", estado: true });
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({
      categoria: row.categoria || "",
      sku: row.sku || "",
      nombre: row.nombre || "",
      descripcion: row.descripcion || "",
      precio_base: row.precio_base || "",
      stock: row.stock ?? "",
      peso: row.peso || "",
      estado: Boolean(row.estado)
    });
    setErrors({});
    setModalOpen(true);
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validate() {
    const nextErrors = validateRequiredFields(form, ["categoria", "sku", "nombre", "descripcion", "precio_base", "stock", "peso"]);

    if (!nextErrors.precio_base && !isPositiveNumber(form.precio_base)) {
      nextErrors.precio_base = "Debe ser mayor a cero";
    }

    if (!nextErrors.stock && !isZeroOrPositiveNumber(form.stock)) {
      nextErrors.stock = "No puede ser negativo";
    }

    if (!nextErrors.peso && !isZeroOrPositiveNumber(form.peso)) {
      nextErrors.peso = "No puede ser negativo";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) {
      notify("warning", "Revisa los datos del producto");
      return;
    }

    const payload = {
      ...form,
      categoria: Number(form.categoria),
      precio_base: String(form.precio_base),
      stock: Number(form.stock),
      peso: String(form.peso)
    };

    try {
      if (editing) {
        await productService.update(editing.id, payload);
        notify("success", "Producto actualizado");
      } else {
        await productService.create(payload);
        notify("success", "Producto creado");
      }

      setModalOpen(false);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function confirmDelete() {
    try {
      await productService.remove(deleting.id);
      notify("success", "Producto eliminado");
      setDeleting(null);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const categoryOptions = categories.map((item) => ({ value: item.id, label: item.nombre }));

  const columns = [
    { key: "id", label: "ID" },
    { key: "sku", label: "SKU" },
    { key: "nombre", label: "Producto" },
    { key: "categoria_nombre", label: "Categoria" },
    { key: "precio_base", label: "Precio", render: (row) => formatMoney(row.precio_base) },
    { key: "stock", label: "Stock" },
    { key: "estado", label: "Estado", render: (row) => (row.estado ? "Activo" : "Inactivo") }
  ];

  return (
    <section>
      <PageHeader
        title="Productos"
        subtitle="Catalogo internacional de productos"
        action={
          canManage ? (
            <button className="btn primary" type="button" onClick={openCreate}>
              <Plus size={18} />
              Nuevo producto
            </button>
          ) : null
        }
      />
      <DataTable columns={columns} rows={rows} onEdit={canManage ? openEdit : null} onDelete={canManage ? setDeleting : null} />
      {modalOpen && (
        <Modal title={editing ? "Editar producto" : "Crear producto"} onClose={() => setModalOpen(false)}>
          <form className="form-grid two" onSubmit={handleSubmit}>
            <FormField label="Categoria" name="categoria" type="select" value={form.categoria} onChange={handleChange} options={categoryOptions} error={errors.categoria} />
            <FormField label="SKU" name="sku" value={form.sku} onChange={handleChange} error={errors.sku} />
            <FormField label="Nombre" name="nombre" value={form.nombre} onChange={handleChange} error={errors.nombre} />
            <FormField label="Precio base" name="precio_base" type="number" value={form.precio_base} onChange={handleChange} error={errors.precio_base} />
            <FormField label="Stock" name="stock" type="number" value={form.stock} onChange={handleChange} error={errors.stock} />
            <FormField label="Peso" name="peso" type="number" value={form.peso} onChange={handleChange} error={errors.peso} />
            <FormField label="Descripcion" name="descripcion" type="textarea" value={form.descripcion} onChange={handleChange} error={errors.descripcion} />
            <label className="check-field">
              <input type="checkbox" name="estado" checked={form.estado} onChange={handleChange} />
              Activo
            </label>
            <button className="btn primary full" type="submit">
              Guardar
            </button>
          </form>
        </Modal>
      )}
      {deleting && (
        <Modal title="Confirmar eliminacion" onClose={() => setDeleting(null)}>
          <ConfirmBox message={`Eliminar producto ${deleting.nombre}?`} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
        </Modal>
      )}
    </section>
  );
}

export default ProductPage;
