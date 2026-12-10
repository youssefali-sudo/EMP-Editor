"use client";

import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

import { useMemo, useRef, useState } from "react";
import {
  ArrowUpRight, Bell, ChevronDown, Clapperboard, Cloud, FilePlus2,
  FileText, FolderOpen, Grid2X2, HelpCircle, Home, Image, Layers3,
  LayoutTemplate, MoreHorizontal, Play, Plus, Search, Settings2,
  Sparkles, Upload, WandSparkles, X, Check, Clock3, Film, Type,
  Scissors, Music2, Download, PanelLeftClose, Menu
} from "lucide-react";

type Project = { id: number; title: string; type: "Video" | "PDF"; updated: string; tone: string };

export default function HomePage() {
  const [active, setActive] = useState("Home");
  const [query, setQuery] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoName, setVideoName] = useState("");
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState("");
  const [showEditor, setShowEditor] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [pdfName, setPdfName] = useState("Untitled document");
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState("");
  const [pdfText, setPdfText] = useState("Your text here");
  const [pdfPageNumber, setPdfPageNumber] = useState(1);
  const [pdfFontSize, setPdfFontSize] = useState(24);
  const [pdfX, setPdfX] = useState(60);
  const [pdfY, setPdfY] = useState(700);
  const [pdfColor, setPdfColor] = useState("#17191f");
  const [pdfPages, setPdfPages] = useState(1);
  const [pdfStatus, setPdfStatus] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const [projects, setProjects] = useState<Project[]>([
    { id: 1, title: "Brand film — Summer collection", type: "Video", updated: "Edited yesterday", tone: "blue" },
    { id: 2, title: "Creative portfolio 2026", type: "PDF", updated: "Edited 2 days ago", tone: "rose" },
    { id: 3, title: "Product launch teaser", type: "Video", updated: "Edited 4 days ago", tone: "violet" },
  ]);
  const filtered = useMemo(() => projects.filter(p => p.title.toLowerCase().includes(query.toLowerCase())), [projects, query]);

  function openVideo(file?: File) {
    if (!file) return;
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(URL.createObjectURL(file));
    setVideoName(file.name);
    setTrimStart(0);
    setTrimEnd(0);
    setExportStatus("");
    setShowEditor(true);
    setActive("Video editor");
  }

  function setTrimPoint(point: "start" | "end") {
    const video = videoRef.current;
    if (!video) return;
    if (point === "start") setTrimStart(Math.min(video.currentTime, Math.max(0, trimEnd - 0.1)));
    else setTrimEnd(Math.max(video.currentTime, trimStart + 0.1));
  }

  async function previewTrim() {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = trimStart;
    await video.play();
    const stopAt = () => {
      if (video.currentTime >= trimEnd) {
        video.pause();
        video.removeEventListener("timeupdate", stopAt);
      }
    };
    video.addEventListener("timeupdate", stopAt);
  }

  async function exportTrim() {
    const video = videoRef.current as (HTMLVideoElement & { captureStream?: () => MediaStream; mozCaptureStream?: () => MediaStream }) | null;
    if (!video || !video.duration || trimEnd <= trimStart) return;
    const capture = video.captureStream || video.mozCaptureStream;
    if (!capture || !window.MediaRecorder) {
      setExportStatus("This browser does not support local video export. Try a recent version of Chrome or Edge.");
      return;
    }
    setIsExporting(true);
    setExportStatus("Preparing your clip…");
    const stream = capture.call(video);
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
      ? "video/webm;codecs=vp9,opus"
      : MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus") ? "video/webm;codecs=vp8,opus" : "video/webm";
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    recorder.onerror = () => {
      setIsExporting(false);
      setExportStatus("Export failed. Please try again in Chrome.");
      stream.getTracks().forEach(track => track.stop());
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = (videoName.replace(/\\.[^.]+$/, "") || "emp-editor-clip") + "-trimmed.webm";
      link.click();
      URL.revokeObjectURL(url);
      stream.getTracks().forEach(track => track.stop());
      setIsExporting(false);
      setExportStatus("Your trimmed video was exported as a WebM file.");
    };
    try {
      video.pause();
      if (Math.abs(video.currentTime - trimStart) > 0.05) {
        await new Promise<void>(resolve => {
          video.addEventListener("seeked", () => resolve(), { once: true });
          video.currentTime = trimStart;
        });
      }
      recorder.start(250);
      await video.play();
      setExportStatus("Recording the selected section in real time…");
      const stopAtEnd = () => {
        if (video.currentTime >= trimEnd) {
          video.pause();
          video.removeEventListener("timeupdate", stopAtEnd);
          if (recorder.state !== "inactive") recorder.stop();
        }
      };
      video.addEventListener("timeupdate", stopAtEnd);
    } catch {
      if (recorder.state !== "inactive") recorder.stop();
      setIsExporting(false);
      setExportStatus("Could not start export. Press play once, then try again.");
    }
  }

  function setPdfPreview(blob: Blob) {
    const nextUrl = URL.createObjectURL(blob);
    if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);
    setPdfPreviewUrl(nextUrl);
  }

  async function createBlankPdf() {
    const doc = await PDFDocument.create();
    doc.addPage([595.28, 841.89]);
    const bytes = await doc.save();
    setPdfBytes(bytes);
    setPdfPages(1);
    setPdfPageNumber(1);
    setPdfName("Untitled document");
    setPdfPreview(new Blob([bytes.slice().buffer as ArrayBuffer], { type: "application/pdf" }));
    setPdfStatus("Blank A4 document created. Add text or pages, then export.");
    setActive("PDF editor");
  }

  async function importPdf(file?: File) {
    if (!file) return;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await PDFDocument.load(bytes);
      setPdfBytes(bytes);
      setPdfPages(doc.getPageCount());
      setPdfPageNumber(1);
      setPdfName(file.name.replace(/\\.pdf$/i, ""));
      setPdfPreview(new Blob([bytes.slice().buffer as ArrayBuffer], { type: "application/pdf" }));
      setPdfStatus("PDF imported locally. Add text overlays or pages, then export your edited copy.");
      setActive("PDF editor");
    } catch {
      setPdfStatus("Could not open this PDF. It may be password-protected or damaged.");
    }
  }

  async function addPdfText() {
    if (!pdfBytes) return;
    try {
      const doc = await PDFDocument.load(pdfBytes);
      const page = doc.getPage(Math.min(Math.max(pdfPageNumber - 1, 0), doc.getPageCount() - 1));
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const hex = pdfColor.replace("#", "");
      const r = parseInt(hex.slice(0, 2), 16) / 255;
      const g = parseInt(hex.slice(2, 4), 16) / 255;
      const b = parseInt(hex.slice(4, 6), 16) / 255;
      page.drawText(pdfText, { x: pdfX, y: pdfY, size: pdfFontSize, font, color: rgb(r, g, b), maxWidth: Math.max(80, page.getWidth() - pdfX - 24), lineHeight: pdfFontSize * 1.25 });
      const bytes = await doc.save();
      setPdfBytes(bytes);
      setPdfPages(doc.getPageCount());
      setPdfPreview(new Blob([bytes.slice().buffer as ArrayBuffer], { type: "application/pdf" }));
      setPdfStatus("Text added to the selected page. Export to save the edited PDF.");
    } catch {
      setPdfStatus("Could not add text to this page. Check the page number and try again.");
    }
  }

  async function addPdfPage() {
    if (!pdfBytes) return;
    const doc = await PDFDocument.load(pdfBytes);
    doc.addPage([595.28, 841.89]);
    const bytes = await doc.save();
    setPdfBytes(bytes);
    setPdfPages(doc.getPageCount());
    setPdfPageNumber(doc.getPageCount());
    setPdfPreview(new Blob([bytes.slice().buffer as ArrayBuffer], { type: "application/pdf" }));
    setPdfStatus("A new A4 page was added.");
  }

  function exportPdf() {
    if (!pdfBytes) return;
    const blob = new Blob([pdfBytes as BlobPart], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = (pdfName || "emp-document").replace(/\\.pdf$/i, "") + "-edited.pdf";
    link.click();
    URL.revokeObjectURL(url);
    setPdfStatus("Your PDF has been exported to your device.");
  }

  function addProject(type: "Video" | "PDF") {
    if (type === "Video") {
      document.getElementById("video-upload")?.click();
      return;
    }
    const item = { id: Date.now(), title: "Untitled PDF design", type: "PDF" as const, updated: "Just created", tone: "rose" };
    setProjects(p => [item, ...p]);
    setActive("PDF editor");
    setShowEditor(false);
  }

  const nav = [
    { label: "Home", icon: Home },
    { label: "Your projects", icon: FolderOpen },
    { label: "Video editor", icon: Clapperboard },
    { label: "PDF editor", icon: FileText },
    { label: "Templates", icon: LayoutTemplate },
    { label: "Brand kit", icon: Layers3 },
  ];

  return (
    <main className="app-shell">
      <input id="video-upload" type="file" accept="video/*" hidden onChange={e => openVideo(e.target.files?.[0])} />
      <input id="pdf-upload" type="file" accept="application/pdf,.pdf" hidden onChange={e => importPdf(e.target.files?.[0])} />
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <a className="brand" href="#"><span className="brand-mark">E</span><span>EMP<span className="brand-light"> Editor</span></span><span className="brand-beta">BETA</span></a>
        <button className="create-button" onClick={() => document.getElementById("video-upload")?.click()}><Plus size={18}/> Create a design <ChevronDown size={15}/></button>
        <div className="side-label">WORKSPACE</div>
        <nav>{nav.map(({label, icon: Icon}) => <button key={label} className={`nav-item ${active === label ? "active" : ""}`} onClick={() => {setActive(label); setShowEditor(false); setMobileMenu(false);}}><Icon size={18}/><span>{label}</span>{label === "Templates" && <span className="new-tag">NEW</span>}</button>)}</nav>
        <div className="side-divider"/>
        <div className="side-label">YOUR SPACE</div>
        <button className="nav-item" onClick={() => setActive("Recent") }><Clock3 size={18}/> Recent designs</button>
        <button className="nav-item" onClick={() => setActive("Shared") }><Grid2X2 size={18}/> Shared with you</button>
        <div className="sidebar-bottom">
          <div className="storage-card"><div className="storage-icon"><Cloud size={17}/></div><b>Your creative space</b><p>Your projects stay on this device in this preview.</p><div className="storage-line"><span/></div><small>Local workspace</small></div>
          <button className="nav-item"><HelpCircle size={18}/> Help center</button>
          <button className="nav-item"><Settings2 size={18}/> Settings</button>
          <div className="profile-row"><div className="avatar">Y</div><div><b>Creator account</b><small>Free workspace</small></div><MoreHorizontal size={19}/></div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)}><Menu size={20}/></button>
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><b>{showEditor ? "Video editor" : active}</b></div>
          <div className="top-actions"><div className="searchbox"><Search size={17}/><input placeholder="Search your projects" value={query} onChange={e => setQuery(e.target.value)}/><kbd>⌘ K</kbd></div><button className="icon-button"><Bell size={18}/></button><button className="upgrade-button" onClick={() => alert("More creative tools are coming soon.")}>Explore tools <ArrowUpRight size={15}/></button></div>
        </header>

        {showEditor && videoUrl ? (
          <div className="editor-page">
            <div className="editor-heading"><div><div className="eyebrow">VIDEO STUDIO / LOCAL EDITING</div><h1>{videoName}</h1><p>Trim and export a selected section. Your source file stays in this browser.</p></div><button className="outline-button" onClick={() => {setShowEditor(false); setActive("Home");}}>Back to workspace</button></div>
            <div className="editor-layout">
              <div className="tool-rail"><button className="tool-active"><Scissors/><span>Trim</span></button><button title="Text tools coming next"><Type/><span>Text</span></button><button title="Audio tools coming next"><Music2/><span>Audio</span></button><button title="Effects coming next"><WandSparkles/><span>Effects</span></button></div>
              <div className="preview-column"><div className="video-stage"><video ref={videoRef} src={videoUrl} controls playsInline onLoadedMetadata={e => setTrimEnd(e.currentTarget.duration || 0)} /></div>
                <div className="timeline-card"><div className="timeline-top"><b>Trim your clip</b><span>Local processing · No upload</span></div>
                  <div className="trim-controls">
                    <label>Start (seconds)<input type="number" min="0" max={Math.max(0, trimEnd - 0.1)} step="0.1" value={trimStart} onChange={e => setTrimStart(Math.max(0, Math.min(Number(e.target.value), Math.max(0, trimEnd - 0.1))))}/></label>
                    <label>End (seconds)<input type="number" min={trimStart + 0.1} max={trimEnd || undefined} step="0.1" value={trimEnd} onChange={e => setTrimEnd(Math.max(trimStart + 0.1, Number(e.target.value)))}/></label>
                    <button className="property-button" onClick={() => setTrimPoint("start")}>Set start at playhead</button>
                    <button className="property-button" onClick={() => setTrimPoint("end")}>Set end at playhead</button>
                  </div>
                  <div className="trim-actions"><button className="primary-button" onClick={previewTrim}><Play size={15}/> Preview selection</button><button className="primary-button" disabled={isExporting || trimEnd <= trimStart} onClick={exportTrim}><Download size={15}/>{isExporting ? "Exporting…" : "Export trimmed video"}</button></div>
                  {exportStatus && <p className="export-status" role="status">{exportStatus}</p>}
                </div>
              </div>
              <aside className="properties"><h3>Properties</h3><label>Media file</label><div className="file-chip"><Film size={17}/><span>{videoName}</span><Check size={15}/></div><label>Clip duration</label><div className="file-chip">{Math.max(0, trimEnd - trimStart).toFixed(1)} seconds selected</div><label>Quick actions</label><button className="property-button" onClick={() => videoRef.current?.play()}><Play size={16}/> Play full video</button><button className="property-button" onClick={() => document.getElementById("video-upload")?.click()}><Upload size={16}/> Replace video</button><div className="coming-note"><Sparkles size={16}/><span>Export runs in real time and creates a WebM file. Advanced timeline, titles, and effects are next.</span></div></aside>
            </div>
          </div>
        ) : active === "PDF editor" ? (
          <div className="editor-page">
            <div className="editor-heading"><div><div className="eyebrow">DOCUMENT STUDIO / LOCAL PDF EDITING</div><h1>{pdfName}</h1><p>Import a PDF or create an A4 document. Changes stay in this browser.</p></div><div className="pdf-top-actions"><button className="outline-button" onClick={() => document.getElementById("pdf-upload")?.click()}><Upload size={15}/> Import PDF</button><button className="primary-button" onClick={createBlankPdf}><Plus size={15}/> New document</button></div></div>
            {!pdfBytes ? <div className="pdf-empty"><div className="pdf-icon"><FileText size={30}/></div><h2>Your document canvas starts here.</h2><p>Create a blank A4 PDF or import an existing document to add text and pages.</p><div className="pdf-actions"><button className="primary-button" onClick={createBlankPdf}><FilePlus2 size={17}/> Create a PDF</button><button className="outline-button" onClick={() => document.getElementById("pdf-upload")?.click()}><Upload size={17}/> Import existing PDF</button></div></div> :
            <div className="pdf-workspace">
              <aside className="pdf-tools"><h3><Type size={16}/> Add text</h3><label>Text content<textarea value={pdfText} onChange={e => setPdfText(e.target.value)} rows={3}/></label>
                <div className="pdf-field-grid"><label>Page<input type="number" min="1" max={pdfPages} value={pdfPageNumber} onChange={e => setPdfPageNumber(Math.max(1,Math.min(pdfPages,Number(e.target.value)||1)))}/></label><label>Font size<input type="number" min="8" max="96" value={pdfFontSize} onChange={e => setPdfFontSize(Math.max(8,Math.min(96,Number(e.target.value)||8)))}/></label><label>X position<input type="number" min="0" value={pdfX} onChange={e => setPdfX(Math.max(0,Number(e.target.value)||0))}/></label><label>Y position<input type="number" min="0" value={pdfY} onChange={e => setPdfY(Math.max(0,Number(e.target.value)||0))}/></label></div>
                <label className="pdf-color-label">Text color<input type="color" value={pdfColor} onChange={e => setPdfColor(e.target.value)}/></label>
                <button className="primary-button pdf-wide" onClick={addPdfText}><Plus size={15}/> Apply text to page</button>
                <button className="outline-button pdf-wide" onClick={addPdfPage}><FilePlus2 size={15}/> Add A4 page</button>
                <button className="primary-button pdf-wide" onClick={exportPdf}><Download size={15}/> Export edited PDF</button>
                <div className="pdf-page-count">{pdfPages} page{pdfPages===1?"":"s"} in document</div>
                {pdfStatus && <p className="export-status" role="status">{pdfStatus}</p>}
              </aside>
              <div className="pdf-preview-panel"><div className="pdf-preview-toolbar"><b>Document preview</b><span>Page {pdfPageNumber} / {pdfPages}</span></div><iframe title="PDF document preview" src={pdfPreviewUrl} /></div>
            </div>}
          </div>
        ) : (
          <div className="dashboard">
            <div className="welcome-row"><div><div className="eyebrow">YOUR CREATIVE WORKSPACE</div><h1>Make something <span>remarkable.</span></h1><p>One space for video stories, beautiful documents, and big ideas.</p></div><div className="welcome-spark"><Sparkles size={25}/></div></div>
            <section className="start-section"><div className="section-heading"><div><h2>What will you create today?</h2><p>Choose a studio and bring your idea to life.</p></div><span className="private-note"><span/> Files stay on your device</span></div>
              <div className="create-grid">
                <button className="create-card video-card" onClick={() => document.getElementById("video-upload")?.click()}><div className="card-icon video-icon"><Clapperboard size={22}/></div><div className="card-arrow"><ArrowUpRight size={18}/></div><h3>Video editor</h3><p>Cut, arrange, and shape your next story.</p><div className="card-footer"><span>VIDEO STUDIO</span><span className="mini-dots">•••</span></div></button>
                <button className="create-card pdf-card" onClick={() => addProject("PDF")}><div className="card-icon pdf-icon"><FileText size={22}/></div><div className="card-arrow"><ArrowUpRight size={18}/></div><h3>PDF designer</h3><p>Create elegant documents or edit a PDF.</p><div className="card-footer"><span>DOCUMENT STUDIO</span><span className="mini-dots">•••</span></div></button>
                <button className="create-card design-card" onClick={() => setActive("Templates")}><div className="card-icon design-icon"><Image size={22}/></div><div className="card-arrow"><ArrowUpRight size={18}/></div><h3>Design studio</h3><p>Explore layouts, typography, and ideas.</p><div className="card-footer"><span>CREATIVE TOOLS</span><span className="mini-dots">•••</span></div></button>
              </div>
            </section>
            <section className="projects-section"><div className="section-heading"><div><h2>Recent projects</h2><p>Pick up right where your creativity left off.</p></div><button className="text-button" onClick={() => setActive("Your projects")}>View all <ArrowUpRight size={15}/></button></div>
              <div className="project-grid">{filtered.map(project => <button className="project-card" key={project.id} onClick={() => project.type === "Video" ? document.getElementById("video-upload")?.click() : setActive("PDF editor")}><div className={`project-thumb ${project.tone}`}>{project.type === "Video" ? <><div className="thumb-play"><Play size={19} fill="currentColor"/></div><div className="thumb-lines"/></> : <div className="paper-preview"><span/><b>THE CREATIVE<br/>COLLECTION</b><i/><small>DESIGN / 2026</small></div>}<span className="project-type">{project.type}</span></div><div className="project-meta"><div><b>{project.title}</b><small>{project.updated}</small></div><MoreHorizontal size={18}/></div></button>)}</div>
            </section>
            <section className="bottom-banner"><div className="banner-icon"><WandSparkles size={21}/></div><div><b>A little more creative power.</b><p>Beautiful typography, precise editing tools, and a workspace built for ideas.</p></div><button onClick={() => setActive("Templates")}>Explore the studio <ArrowUpRight size={15}/></button></section>
            <footer>© 2026 EMP Editor <span>Made for the curious.</span><span className="footer-status"><span/> All systems ready</span></footer>
          </div>
        )}
      </section>
    </main>
  );
}