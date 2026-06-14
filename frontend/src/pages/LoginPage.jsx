import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../services/authService";
import { errorMessage } from "../services/api";
import { useI18n } from "../i18n/useI18n";

export default function LoginPage() {
  const [correo, setCorreo] = useState("admin12345@gmail.com");
  const [password, setPassword] = useState("admin12345");
  const [error, setError] = useState("");
  const nav = useNavigate();
  const { t } = useI18n();
  const submit = async (e) => {
    e.preventDefault();
    try { const { user } = await login(correo, password); nav((user?.rol || "ADMIN") === "CLIENTE" ? "/catalog" : "/admin"); }
    catch (err) { setError(errorMessage(err)); }
  };
  return <div className="loginPage"><form className="loginCard" onSubmit={submit}><div className="logo big">G</div><h1>Global Commerce Hub</h1><p>International Hub</p>{error && <div className="alert">{error}</div>}<label>{t("email")}<input value={correo} onChange={e=>setCorreo(e.target.value)} /></label><label>{t("password")}<input type="password" value={password} onChange={e=>setPassword(e.target.value)} /></label><button className="primary">{t("login")}</button><div className="demoUsers"><span>admin12345@gmail.com / admin12345</span><span>cliente@gmail.com / 12345678</span><span>almacen@gmail.com / 12345678</span><span>logistica@gmail.com / 12345678</span></div></form></div>;
}
