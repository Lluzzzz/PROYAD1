function ConfirmBox({ message, onConfirm, onCancel }) {
  return (
    <div className="confirm-box">
      <p>{message}</p>
      <div>
        <button className="btn ghost" type="button" onClick={onCancel}>
          Cancelar
        </button>
        <button className="btn danger" type="button" onClick={onConfirm}>
          Eliminar
        </button>
      </div>
    </div>
  );
}

export default ConfirmBox;
