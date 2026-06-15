import { useState } from "react";
import { Download } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import FormField from "../components/FormField.jsx";
import { reportOptions } from "../config/appConfig";
import { downloadReport } from "../services/reportService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { downloadBlob } from "../utils/formatters";

function ReportPage() {
  const { notify } = useToast();
  const [type, setType] = useState("summary");

  async function download(format) {
    try {
      const blob = await downloadReport(format, type);
      const ext = format === "excel" ? "xlsx" : format;
      downloadBlob(blob, `reporte_${type}.${ext}`);
      notify("success", "Reporte descargado");
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  return (
    <section>
      <PageHeader title="Reportes" subtitle="Descarga de reportes en PDF, Excel y CSV" />
      <div className="report-panel">
        <FormField label="Tipo de reporte" name="type" type="select" value={type} onChange={(event) => setType(event.target.value)} options={reportOptions} />
        <div className="report-actions">
          <button type="button" className="btn primary" onClick={() => download("pdf")}><Download size={18} />PDF</button>
          <button type="button" className="btn primary" onClick={() => download("excel")}><Download size={18} />Excel</button>
          <button type="button" className="btn primary" onClick={() => download("csv")}><Download size={18} />CSV</button>
        </div>
      </div>
    </section>
  );
}

export default ReportPage;
