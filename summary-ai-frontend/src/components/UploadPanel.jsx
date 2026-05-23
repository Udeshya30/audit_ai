import { useState } from "react";
import { FiAlertCircle, FiCheckCircle, FiFileText, FiUploadCloud } from "react-icons/fi";
import { uploadPdf } from "../api/auditApi";
import "../styles/upload.scss";

export default function UploadPanel({ onSummary }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const selectFile = (selectedFile) => {
    if (!selectedFile) return;

    const isPdf =
      selectedFile.type === "application/pdf" ||
      selectedFile.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setFile(null);
      setError("Upload a PDF audit report to continue.");
      return;
    }

    setFile(selectedFile);
    setError("");
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Select a PDF audit report first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await uploadPdf(file);
      onSummary(res.data);
    } catch (uploadError) {
      const message =
        uploadError?.response?.data?.detail ||
        "Could not process this report. Check that the backend is running and try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    selectFile(event.dataTransfer.files?.[0]);
  };

  const fileSize = file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "";

  return (
    <section className="upload-panel card-glass">
      <div className="upload-copy">
        <p className="section-kicker">Document intake</p>
        <h2>Start with one audit PDF.</h2>
        <p>
          Upload the source report and the dashboard will return a structured
          executive summary, financial exposure, risk score, and findings table.
        </p>
      </div>

      <div
        className={`upload-dropzone ${dragging ? "is-dragging" : ""} ${file ? "has-file" : ""}`}
        onDragEnter={() => setDragging(true)}
        onDragLeave={() => setDragging(false)}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
      >
        <FiUploadCloud aria-hidden="true" />
        <div>
          <h3>{file ? "Report ready" : "Drop your PDF here"}</h3>
          <p>
            {file
              ? "Review the selected file before generating the summary."
              : "or choose a file from your device"}
          </p>
        </div>

        <label className="btn btn-primary" htmlFor="audit-pdf">
          Choose PDF
        </label>
        <input
          id="audit-pdf"
          type="file"
          accept="application/pdf,.pdf"
          onChange={(event) => selectFile(event.target.files?.[0])}
        />
      </div>

      {file && (
        <div className="selected-file">
          <FiFileText aria-hidden="true" />
          <div>
            <strong>{file.name}</strong>
            <span>{fileSize}</span>
          </div>
          <FiCheckCircle className="file-ok" aria-label="Selected" />
        </div>
      )}

      {error && (
        <div className="upload-error" role="alert">
          <FiAlertCircle aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <button className="btn btn-dark upload-action" onClick={handleUpload} disabled={loading}>
        {loading ? "Generating summary..." : "Generate summary"}
      </button>
    </section>
  );
}
