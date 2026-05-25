import { useState, useRef } from "react";
import formSubmit from "../utils/callApi";

const categories = [
  "Bug Report",
  "Feature Request",
  "General Inquiry",
  "Partnership",
  "Press & Media",
  "Other",
];

const initialForm = {
  fullName: "",
  email: "",
  category: "",
  title: "",
  description: "",
};

export default function SubmitForm() {
  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const fileInputRef = useRef(null);

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
    if (!form.category) e.category = "Please select a category";
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.description.trim()) e.description = "Description is required";
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: null }));
  };

  const handleFile = (f) => { if (f) setFile(f); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setServerError(null);

    try {
      const formData = new FormData(); // ✅ FormData not JSON
      formData.append('fullName', form.fullName);
      formData.append('email', form.email);
      formData.append('category', form.category);
      formData.append('title', form.title);
      formData.append('description', form.description);
      if (file) formData.append('file', file); // ✅ actual file

      await formSubmit(formData);
      setSubmitted(true);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };
  const reset = () => {
    setSubmitted(false);
    setForm(initialForm);
    setFile(null);
    setErrors({});
    setServerError(null);
  };

  if (submitted) return (
    <div style={s.page}>
      <div style={s.successCard}>
        <div style={s.checkBox}>✓</div>
        <h2 style={s.successHead}>Received!</h2>
        <p style={s.successSub}>We'll get back to <strong>{form.email}</strong> shortly.</p>
        <button style={s.resetBtn} onClick={reset}>Submit another</button>
      </div>
    </div>
  );

  return (
    <div style={s.page}>
      <div style={s.card}>

        <div style={s.header}>
          <span style={s.tag}>NEW SUBMISSION</span>
          <h1 style={s.title}>Tell us something</h1>
          <p style={s.subtitle}>Fill in the details below — every field matters.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate style={s.form}>

          <div style={s.row2}>
            <div style={s.field}>
              <label style={s.label} htmlFor="fullName">Full name</label>
              <input
                id="fullName" name="fullName" type="text"
                style={{ ...s.input, ...(errors.fullName ? s.inputErr : {}) }}
                placeholder="Jane Doe" value={form.fullName} onChange={handleChange}
              />
              {errors.fullName && <span style={s.errMsg}>{errors.fullName}</span>}
            </div>
            <div style={s.field}>
              <label style={s.label} htmlFor="email">Email address</label>
              <input
                id="email" name="email" type="email"
                style={{ ...s.input, ...(errors.email ? s.inputErr : {}) }}
                placeholder="jane@example.com" value={form.email} onChange={handleChange}
              />
              {errors.email && <span style={s.errMsg}>{errors.email}</span>}
            </div>
          </div>

          <div style={s.field}>
            <label style={s.label} htmlFor="category">Category</label>
            <div style={{ position: "relative" }}>
              <select
                id="category" name="category"
                style={{ ...s.input, ...(errors.category ? s.inputErr : {}) }}
                value={form.category} onChange={handleChange}
              >
                <option value="">Select a category…</option>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
              <span style={s.arrow}>↓</span>
            </div>
            {errors.category && <span style={s.errMsg}>{errors.category}</span>}
          </div>

          <div style={s.field}>
            <label style={s.label} htmlFor="title">Title</label>
            <input
              id="title" name="title" type="text"
              style={{ ...s.input, ...(errors.title ? s.inputErr : {}) }}
              placeholder="A short, descriptive title" value={form.title} onChange={handleChange}
            />
            {errors.title && <span style={s.errMsg}>{errors.title}</span>}
          </div>

          <div style={s.field}>
            <label style={s.label} htmlFor="description">Description</label>
            <textarea
              id="description" name="description" rows={5}
              style={{ ...s.input, ...(errors.description ? s.inputErr : {}), resize: "vertical", minHeight: 110 }}
              placeholder="Explain in detail…" value={form.description} onChange={handleChange}
            />
            {errors.description && <span style={s.errMsg}>{errors.description}</span>}
          </div>

          <div style={s.field}>
            <label style={s.label}>Attachment</label>
            <div
              style={{ ...s.dropzone, ...(dragOver ? s.dropzoneOver : {}), ...(file ? s.dropzoneFilled : {}) }}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
              role="button" tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && fileInputRef.current?.click()}
            >
              <input ref={fileInputRef} type="file" style={{ display: "none" }}
                onChange={(e) => handleFile(e.target.files[0])} />
              {file ? (
                <div style={s.fileInfo}>
                  <span style={{ fontSize: 20 }}>📎</span>
                  <div>
                    <p style={s.fileName}>{file.name}</p>
                    <p style={s.fileSize}>{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button type="button" style={s.removeBtn}
                    onClick={(e) => { e.stopPropagation(); setFile(null); }}>✕</button>
                </div>
              ) : (
                <div style={{ textAlign: "center" }}>
                  <p style={{ fontSize: 22, marginBottom: 6 }}>↑</p>
                  <p style={s.dropText}>Drop a file or <span style={s.dropLink}>browse</span></p>
                  <p style={s.dropHint}>PNG, PDF, DOCX — up to 10 MB</p>
                </div>
              )}
            </div>
          </div>

          {serverError && (
            <div style={s.serverErr}>{serverError}</div>
          )}

          <button type="submit" style={s.submitBtn} disabled={loading}>
            {loading ? (
              <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={s.spinner} />Submitting…
              </span>
            ) : (
              <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                Submit <span>→</span>
              </span>
            )}
          </button>

        </form>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "#f5f2ec", display: "flex", justifyContent: "center", alignItems: "flex-start", padding: "3rem 1rem 4rem", fontFamily: "'DM Sans', sans-serif" },
  card: { width: "100%", maxWidth: 640, background: "#fff", border: "2px solid #1a1a2e", boxShadow: "8px 8px 0 #1a1a2e" },
  header: { background: "#1a1a2e", padding: "2rem 2.5rem 1.75rem" },
  tag: { fontFamily: "sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: "0.18em", color: "#e8d5b7", display: "block", marginBottom: 8 },
  title: { fontFamily: "sans-serif", fontSize: "2rem", fontWeight: 800, color: "#fff", lineHeight: 1.05, marginBottom: 6 },
  subtitle: { fontSize: 13, color: "rgba(255,255,255,0.45)", fontWeight: 300 },
  form: { padding: "2rem 2.5rem", display: "flex", flexDirection: "column", gap: "1.3rem" },
  row2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" },
  field: { display: "flex", flexDirection: "column", gap: 5 },
  label: { fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", color: "#1a1a2e", textTransform: "uppercase" },
  input: { width: "100%", background: "#fafaf8", border: "1.5px solid #d4cfc7", borderRadius: 0, padding: "0.65rem 0.9rem", fontFamily: "inherit", fontSize: 14, color: "#1a1a2e", outline: "none", appearance: "none", WebkitAppearance: "none" },
  inputErr: { borderColor: "#c0392b", boxShadow: "3px 3px 0 #c0392b" },
  errMsg: { fontSize: 11, color: "#c0392b", fontWeight: 500 },
  arrow: { position: "absolute", right: "0.9rem", top: "50%", transform: "translateY(-50%)", fontSize: 12, color: "#888", pointerEvents: "none" },
  dropzone: { border: "1.5px dashed #c4bfb7", background: "#fafaf8", padding: "1.5rem 1rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", minHeight: 90 },
  dropzoneOver: { borderColor: "#1a1a2e", borderStyle: "solid", background: "#eeeae2" },
  dropzoneFilled: { borderStyle: "solid", borderColor: "#1a1a2e", background: "#fff" },
  dropText: { fontSize: 13, color: "#555" },
  dropLink: { color: "#1a1a2e", fontWeight: 600, textDecoration: "underline" },
  dropHint: { fontSize: 11, color: "#aaa", marginTop: 3 },
  fileInfo: { display: "flex", alignItems: "center", gap: 12, width: "100%" },
  fileName: { fontSize: 13, fontWeight: 500, color: "#1a1a2e", wordBreak: "break-all" },
  fileSize: { fontSize: 11, color: "#888", marginTop: 2 },
  removeBtn: { marginLeft: "auto", background: "none", border: "1.5px solid #d4cfc7", borderRadius: 0, width: 26, height: 26, cursor: "pointer", fontSize: 11, color: "#888", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  submitBtn: { marginTop: 4, width: "100%", background: "#1a1a2e", color: "#fff", border: "2px solid #1a1a2e", borderRadius: 0, padding: "0.9rem 2rem", fontSize: 14, fontWeight: 700, letterSpacing: "0.08em", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", minHeight: 52 },
  spinner: { width: 16, height: 16, border: "2px solid rgba(255,255,255,0.25)", borderTopColor: "#fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.65s linear infinite" },
  serverErr: { fontSize: 13, color: "#c0392b", background: "#fdf0f0", border: "1.5px solid #c0392b", padding: "0.65rem 0.9rem", fontWeight: 500 },
  successCard: { width: "100%", maxWidth: 440, background: "#fff", border: "2px solid #1a1a2e", boxShadow: "8px 8px 0 #1a1a2e", padding: "3rem 2.5rem", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" },
  checkBox: { fontSize: "1.8rem", fontWeight: 800, color: "#1a1a2e", background: "#e8d5b7", width: 64, height: 64, display: "flex", alignItems: "center", justifyContent: "center" },
  successHead: { fontSize: "1.6rem", fontWeight: 800, color: "#1a1a2e" },
  successSub: { fontSize: 14, color: "#666", lineHeight: 1.6 },
  resetBtn: { background: "none", border: "1.5px solid #1a1a2e", padding: "0.5rem 1.3rem", fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", color: "#1a1a2e", cursor: "pointer", borderRadius: 0 },
};