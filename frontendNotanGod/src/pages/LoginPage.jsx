import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Mail, ShieldCheck } from "lucide-react";
import { login } from "../services/authService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { isEmail, isEmpty } from "../utils/validators";
import { roleHomeMap } from "../config/appConfig";

function LoginPage() {
  const navigate = useNavigate();
  const { notify } = useToast();
  const [form, setForm] = useState({ correo: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function change(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validate() {
    const nextErrors = {};
    if (isEmpty(form.correo)) nextErrors.correo = "Correo obligatorio";
    else if (!isEmail(form.correo)) nextErrors.correo = "Correo no valido";
    if (isEmpty(form.password)) nextErrors.password = "Contrasena obligatoria";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function submit(event) {
    event.preventDefault();
    if (!validate()) {
      notify("warning", "Completa el formulario");
      return;
    }

    try {
      setLoading(true);
      const data = await login(form.correo, form.password);
      notify("success", "Sesion iniciada");
      navigate(roleHomeMap[data.user.rol] || "/client", { replace: true });
    } catch (error) {
      notify("error", getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <section className="login-hero">
        <div className="hero-badge">
          <ShieldCheck size={20} />
          Plataforma internacional
        </div>
        <h1>Global Commerce Hub</h1>
        <p>Sistema integral para catalogo, carrito, pedidos, pagos, envios, facturas, reportes y trazabilidad internacional.</p>
      </section>

      <section className="login-card">
        <h2>Iniciar sesion</h2>
        <p>Ingresa con tu correo y contrasena</p>
        <form onSubmit={submit}>
          <label className="input-group">
            <span>Correo</span>
            <div>
              <Mail size={18} />
              <input name="correo" type="email" value={form.correo} onChange={change} placeholder="admin12345@gmail.com" />
            </div>
            {errors.correo && <small>{errors.correo}</small>}
          </label>

          <label className="input-group">
            <span>Contrasena</span>
            <div>
              <Lock size={18} />
              <input name="password" type="password" value={form.password} onChange={change} placeholder="********" />
            </div>
            {errors.password && <small>{errors.password}</small>}
          </label>

          <button type="submit" className="btn primary full" disabled={loading}>
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default LoginPage;
