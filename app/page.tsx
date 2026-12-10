"use client";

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
  const [showEditor, setShowEditor] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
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
    setShowEditor(true);
    setActive("Video editor");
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
            <div className="editor-heading"><div><div className="eyebrow">VIDEO STUDIO / LOCAL PREVIEW</div><h1>{videoName}</h1><p>Your video is previewed locally in this browser.</p></div><button className="outline-button" onClick={() => {setShowEditor(false); setActive("Home");}}>Back to workspace</button></div>
            <div className="editor-layout">
              <div className="tool-rail"><button className="tool-active"><Scissors/><span>Trim</span></button><button><Type/><span>Text</span></button><button><Music2/><span>Audio</span></button><button><WandSparkles/><span>Effects</span></button></div>
              <div className="preview-column"><div className="video-stage"><video ref={videoRef} src={videoUrl} controls playsInline /></div><div className="timeline-card"><div className="timeline-top"><b>Timeline</b><span>Local media · No upload</span></div><div className="track-label"><Film size={15}/> Video 1</div><div className="timeline-track"><div className="clip-block"><span>{videoName}</span></div></div><div className="track-label"><Music2 size={15}/> Audio</div><div className="timeline-track empty-track"><span>Drop audio here (coming soon)</span></div></div></div>
              <aside className="properties"><h3>Properties</h3><label>Media file</label><div className="file-chip"><Film size={17}/><span>{videoName}</span><Check size={15}/></div><label>Quick actions</label><button className="property-button" onClick={() => videoRef.current?.play()}><Play size={16}/> Preview video</button><button className="property-button" onClick={() => document.getElementById("video-upload")?.click()}><Upload size={16}/> Replace video</button><div className="coming-note"><Sparkles size={16}/><span>Multi-track editing, trimming, text and export tools are being built next.</span></div></aside>
            </div>
          </div>
        ) : active === "PDF editor" ? (
          <div className="editor-page"><div className="editor-heading"><div><div className="eyebrow">DOCUMENT STUDIO</div><h1>PDF design studio</h1><p>Create polished documents and edit existing PDFs.</p></div><button className="primary-button" onClick={() => alert("PDF canvas tools are coming in the next build.")}><Plus size={17}/> New document</button></div><div className="pdf-empty"><div className="pdf-icon"><FileText size={30}/></div><h2>Your document canvas starts here.</h2><p>Design from a blank page, bring in an existing PDF, and style every detail.</p><div className="pdf-actions"><button className="primary-button" onClick={() => alert("The editable PDF canvas is part of the next build.")}><FilePlus2 size={17}/> Create a PDF</button><button className="outline-button" onClick={() => alert("PDF import is coming soon.")}><Upload size={17}/> Import existing PDF</button></div></div></div>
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