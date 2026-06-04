import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Mail, ShieldCheck } from "lucide-react";
import { login } from "../services/authService";
import { getErrorMessage } from "../services/errorService";
import { useNotification } from "../context/NotificationContext";
import { isEmail, isEmpty } from "../utils/validators";
import { roleHomeMap } from "../config/appConfig";

function LoginPage() {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const [form, setForm] = useState({ correo: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validate() {
    const nextErrors = {};

    if (isEmpty(form.correo)) {
      nextErrors.correo = "El correo es obligatorio";
    } else if (!isEmail(form.correo)) {
      nextErrors.correo = "El correo no es valido";
    }

    if (isEmpty(form.password)) {
      nextErrors.password = "La contrasena es obligatoria";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) {
      notify("warning", "Revisa los datos del formulario");
      return;
    }

    try {
      setLoading(true);
      const data = await login(form.correo, form.password);

      if (!data.user.estado) {
        notify("error", "El usuario esta desactivado");
        return;
      }

      notify("success", "Inicio de sesion correcto");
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
        <p>Gestion integral para catalogo, pedidos, pagos, envios, facturas y reportes internacionales.</p>
      </section>

      <section className="login-card">
        <div className="login-card-header">
          <h2>Iniciar sesion</h2>
          <p>Ingresa con tu correo y contrasena</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="input-group">
            <span>Correo</span>
            <div>
              <Mail size={18} />
              <input name="correo" type="email" value={form.correo} onChange={handleChange} placeholder="admin@gmail.com" />
            </div>
            {errors.correo && <small>{errors.correo}</small>}
          </label>

          <label className="input-group">
            <span>Contrasena</span>
            <div>
              <Lock size={18} />
              <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="********" />
            </div>
            {errors.password && <small>{errors.password}</small>}
          </label>

          <button className="btn primary full" type="submit" disabled={loading}>
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default LoginPage;
