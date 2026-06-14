import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error.message };
  }
  render() {
    if (this.state.hasError) {
      return <div className="errorBox"><h2>Error en la vista</h2><p>{this.state.message}</p><button onClick={() => location.reload()}>Recargar</button></div>;
    }
    return this.props.children;
  }
}
