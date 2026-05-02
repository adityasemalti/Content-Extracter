import { useState, useRef, useCallback } from "react";
import "./App.css";

// ── Types ──────────────────────────────────────────────────
interface PageData {
  page: number;
  text: string;
  char_count: number;
}

interface ImageData {
  id: string;
  page: number;
  width: number;
  height: number;
  format: string;
  size_bytes: number;
  data_uri: string;
}

interface PDFResult {
  filename: string;
  total_pages: number;
  total_images: number;
  total_characters: number;
  pages: PageData[];
  images: ImageData[];
}

type TabType = "text" | "images";

// ── Constants ──────────────────────────────────────────────
const API_URL = "http://localhost:6000/api/pdf/upload";

// ── Helpers ────────────────────────────────────────────────
function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function formatNumber(n: number): string {
  return new Intl.NumberFormat().format(n);
}

// ═══════════════════════════════════════════════════════════
// Main App
// ═══════════════════════════════════════════════════════════
function App() {
  const [result, setResult] = useState<PDFResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("text");
  const [expandedPages, setExpandedPages] = useState<Set<number>>(new Set());
  const [dragOver, setDragOver] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [fileSize, setFileSize] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Upload handler ─────────────────────────────────────
  const handleUpload = useCallback(async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a PDF file.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setFileName(file.name);
    setFileSize(file.size);

    const formData = new FormData();
    formData.append("pdf", file);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || `Server error (${res.status})`);
      }

      const data: PDFResult = await res.json();
      data.filename = file.name;
      setResult(data);
      setActiveTab("text");

      // Auto-expand first page
      if (data.pages.length > 0) {
        setExpandedPages(new Set([1]));
      }
    } catch (err: any) {
      setError(
        err.message || "Failed to process PDF. Make sure the server is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Drag & Drop handlers ───────────────────────────────
  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(true);
    },
    []
  );

  const handleDragLeave = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
    },
    []
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleUpload(file);
    },
    [handleUpload]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleUpload(file);
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    [handleUpload]
  );

  // ── Page expand/collapse ───────────────────────────────
  const togglePage = (page: number) => {
    setExpandedPages((prev) => {
      const next = new Set(prev);
      if (next.has(page)) next.delete(page);
      else next.add(page);
      return next;
    });
  };

  const expandAll = () => {
    if (result) {
      setExpandedPages(new Set(result.pages.map((p) => p.page)));
    }
  };

  const collapseAll = () => {
    setExpandedPages(new Set());
  };

  // ── Copy text ──────────────────────────────────────────
  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  // ── Copy all text ──────────────────────────────────────
  const copyAllText = () => {
    if (!result) return;
    const allText = result.pages
      .map((p) => `--- Page ${p.page} ---\n${p.text}`)
      .join("\n\n");
    copyText(allText, "all");
  };

  // ── Download image ─────────────────────────────────────
  const downloadImage = (dataUri: string, id: string) => {
    const link = document.createElement("a");
    link.href = dataUri;
    link.download = `${id}.png`;
    link.click();
  };

  // ── Reset ──────────────────────────────────────────────
  const handleReset = () => {
    setResult(null);
    setError(null);
    setFileName("");
    setFileSize(0);
    setExpandedPages(new Set());
  };

  // ═══════════════════════════════════════════════════════
  // Render
  // ═══════════════════════════════════════════════════════
  return (
    <div className="app">
      {/* ── Header ──────────────────────────────────────── */}
      <header className="header">
        <div className="header-brand">
          <div className="header-logo">🤖</div>
          <div className="header-title">
            PDF <span>AI Agent</span>
          </div>
        </div>
        <div className="header-badge">AI Powered</div>
      </header>

      {/* ── Main ────────────────────────────────────────── */}
      <main className="main-content">
        {!result && !loading && (
          <>
            {/* ── Hero ──────────────────────────────────── */}
            <section className="hero">
              <h1>
                Extract <span className="gradient-text">Text & Images</span>
                <br />
                from any PDF
              </h1>
              <p>
                Drop your PDF and our AI agent will instantly extract all text
                content and embedded images with perfect accuracy.
              </p>
            </section>

            {/* ── Upload Zone ───────────────────────────── */}
            <div className="upload-zone-wrapper">
              <div
                id="upload-zone"
                className={`upload-zone ${dragOver ? "drag-over" : ""}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="upload-zone-icon">📄</div>
                <h3>Drag & drop your PDF here</h3>
                <p>
                  or{" "}
                  <span className="browse-link">browse your files</span>
                </p>
                <p className="file-limit">PDF files up to 50MB supported</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="upload-input"
                  onChange={handleFileChange}
                  id="file-input"
                />
              </div>
            </div>
          </>
        )}

        {/* ── Error Banner ──────────────────────────────── */}
        {error && (
          <div className="error-banner" role="alert">
            <span className="error-banner-icon">⚠️</span>
            <span className="error-banner-text">{error}</span>
            <button
              className="error-banner-close"
              onClick={() => setError(null)}
              aria-label="Dismiss error"
            >
              ✕
            </button>
          </div>
        )}

        {/* ── Processing ────────────────────────────────── */}
        {loading && (
          <div className="processing-state">
            <div className="processing-spinner" />
            <h3>Processing your PDF…</h3>
            <p>
              Extracting text and images from{" "}
              <strong>{fileName}</strong>
            </p>
            <div className="processing-bar">
              <div className="processing-bar-fill" />
            </div>
          </div>
        )}

        {/* ── Results ───────────────────────────────────── */}
        {result && (
          <div className="results">
            {/* File info */}
            <div className="file-info-bar">
              <div className="file-info-icon">📕</div>
              <div className="file-info-details">
                <div className="file-info-name">{result.filename}</div>
                <div className="file-info-size">
                  {formatBytes(fileSize)} · {result.total_pages} pages
                </div>
              </div>
              <button
                className="btn btn-ghost"
                onClick={handleReset}
                id="new-upload-btn"
              >
                ← New Upload
              </button>
            </div>

            {/* Stats */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📑</div>
                <div className="stat-value">{result.total_pages}</div>
                <div className="stat-label">Pages</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🔤</div>
                <div className="stat-value">
                  {formatNumber(result.total_characters)}
                </div>
                <div className="stat-label">Characters</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🖼️</div>
                <div className="stat-value">{result.total_images}</div>
                <div className="stat-label">Images</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✅</div>
                <div className="stat-value">Done</div>
                <div className="stat-label">Status</div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="tab-nav" role="tablist">
              <button
                role="tab"
                className={`tab-btn ${activeTab === "text" ? "active" : ""}`}
                onClick={() => setActiveTab("text")}
                aria-selected={activeTab === "text"}
                id="tab-text"
              >
                📝 Text Content
                <span className="tab-count">{result.total_pages}</span>
              </button>
              <button
                role="tab"
                className={`tab-btn ${activeTab === "images" ? "active" : ""}`}
                onClick={() => setActiveTab("images")}
                aria-selected={activeTab === "images"}
                id="tab-images"
              >
                🖼️ Images
                <span className="tab-count">{result.total_images}</span>
              </button>
            </div>

            {/* ── Text Tab ──────────────────────────────── */}
            {activeTab === "text" && (
              <div>
                <div className="results-header">
                  <h2 className="results-title">Extracted Text</h2>
                  <div className="results-actions">
                    <button
                      className="btn btn-secondary"
                      onClick={expandAll}
                      id="expand-all-btn"
                    >
                      ↕ Expand All
                    </button>
                    <button
                      className="btn btn-secondary"
                      onClick={collapseAll}
                      id="collapse-all-btn"
                    >
                      ↕ Collapse All
                    </button>
                    <button
                      className={`btn btn-primary ${copiedId === "all" ? "copied" : ""}`}
                      onClick={copyAllText}
                      id="copy-all-btn"
                    >
                      {copiedId === "all" ? "✓ Copied!" : "📋 Copy All"}
                    </button>
                  </div>
                </div>

                <div className="text-pages">
                  {result.pages.map((page) => (
                    <div
                      key={page.page}
                      className="text-page-card"
                      style={{
                        animationDelay: `${page.page * 0.05}s`,
                      }}
                    >
                      <div
                        className="text-page-header"
                        onClick={() => togglePage(page.page)}
                        role="button"
                        tabIndex={0}
                        aria-expanded={expandedPages.has(page.page)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            togglePage(page.page);
                          }
                        }}
                      >
                        <div className="text-page-label">
                          <div className="page-number">{page.page}</div>
                          <h4>Page {page.page}</h4>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <span className="text-page-meta">
                            {formatNumber(page.char_count)} chars
                          </span>
                          <button
                            className={`copy-btn ${copiedId === `p${page.page}` ? "copied" : ""}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              copyText(page.text, `p${page.page}`);
                            }}
                          >
                            {copiedId === `p${page.page}` ? "✓ Copied" : "📋 Copy"}
                          </button>
                          <span
                            className={`toggle-arrow ${expandedPages.has(page.page) ? "expanded" : ""}`}
                          >
                            ▼
                          </span>
                        </div>
                      </div>
                      <div
                        className={`text-page-body ${expandedPages.has(page.page) ? "" : "collapsed"}`}
                      >
                        {page.text.trim() ? (
                          <div className="text-content">{page.text}</div>
                        ) : (
                          <div className="text-empty">
                            No text content found on this page
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Images Tab ────────────────────────────── */}
            {activeTab === "images" && (
              <div>
                <div className="results-header">
                  <h2 className="results-title">Extracted Images</h2>
                </div>

                {result.images.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">🖼️</div>
                    <h3>No images found</h3>
                    <p>This PDF doesn't contain any embedded images.</p>
                  </div>
                ) : (
                  <div className="image-gallery">
                    {result.images.map((img, idx) => (
                      <div
                        key={img.id}
                        className="image-card"
                        style={{ animationDelay: `${idx * 0.06}s` }}
                      >
                        <div
                          className="image-preview"
                          onClick={() => setLightboxImage(img.data_uri)}
                          style={{ cursor: "pointer" }}
                        >
                          <img
                            src={img.data_uri}
                            alt={`Extracted from page ${img.page}`}
                            loading="lazy"
                          />
                        </div>
                        <div className="image-info">
                          <div className="image-meta">
                            <span className="image-meta-id">
                              Page {img.page} — Image {idx + 1}
                            </span>
                            <span className="image-meta-details">
                              {img.width}×{img.height} · {img.format.toUpperCase()} ·{" "}
                              {formatBytes(img.size_bytes)}
                            </span>
                          </div>
                          <div className="image-actions">
                            <button
                              className="icon-btn"
                              title="View full size"
                              onClick={() => setLightboxImage(img.data_uri)}
                            >
                              🔍
                            </button>
                            <button
                              className="icon-btn"
                              title="Download"
                              onClick={() =>
                                downloadImage(img.data_uri, img.id)
                              }
                            >
                              ⬇
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* ── Lightbox ────────────────────────────────────── */}
      {lightboxImage && (
        <div
          className="lightbox-overlay"
          onClick={() => setLightboxImage(null)}
        >
          <button
            className="lightbox-close"
            onClick={() => setLightboxImage(null)}
            aria-label="Close lightbox"
          >
            ✕
          </button>
          <img
            src={lightboxImage}
            alt="Full size preview"
            className="lightbox-content"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

export default App;
