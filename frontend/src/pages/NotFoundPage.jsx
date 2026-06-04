import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="not-found-page">
      <div>
        <h1>404</h1>
        <p>La pagina solicitada no existe</p>
        <Link className="btn primary" to="/login">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
