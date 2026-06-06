function ConfirmBox({ message, onConfirm, onCancel }) {
  return (
    <div className="confirm-box">
      <p>{message}</p>
      <div>
        <button type="button" className="btn ghost" onClick={onCancel}>Cancelar</button>
        <button type="button" className="btn danger" onClick={onConfirm}>Eliminar</button>
      </div>
    </div>
  );
}

export default ConfirmBox;
