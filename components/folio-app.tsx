"use client";

import {
  Bold, Check, ChevronDown, Clock3, Cloud, Download, FilePlus2, FileText, FolderOpen,
  Heading1, Heading2, History, Import, Italic, List, ListOrdered, LoaderCircle,
  Lock, Menu, MoreHorizontal, Pencil, Plus, Redo2, Search, Share2, Trash2,
  Underline, Undo2, Users, X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { demoUsers, getDemoUser, type DemoUserId } from "@/lib/demo-users";
import { canEditDocument } from "@/lib/document-permissions";
import { escapeHtml, markdownToHtml } from "@/lib/markdown";
import { sanitizeRichText } from "@/lib/sanitize-rich-text";
import { exportFilename, richTextToMarkdown, richTextToPlainText, type ExportFormat } from "@/lib/export-document";
import { convertDocxToHtml } from "@/lib/import-docx";

type DocumentRecord = { id: string; title: string; content: string; ownerId: string; createdAt: string; updatedAt: string };
type Revision = { id: number; title: string; content: string; authorId: string; createdAt: string };
type SaveState = "saved" | "saving" | "unsaved" | "error";

const starterContent = `<h1>Untitled document</h1><p>Start writing something remarkable…</p>`;

function relativeTime(value: string) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(value));
}

function UserAvatar({ userId, small = false }: { userId: string; small?: boolean }) {
  const user = getDemoUser(userId);
  return <span className={`avatar ${small ? "avatar-small" : ""}`} style={{ backgroundColor: user.color }} title={user.name}>{user.initials}</span>;
}

export function FolioApp() {
  const [userId, setUserId] = useState<DemoUserId>("ali");
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [query, setQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [documentMenuId, setDocumentMenuId] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [selectedShareUser, setSelectedShareUser] = useState<DemoUserId>("maya");
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = documents.find((document) => document.id === activeId) ?? null;
  const activeCanEdit = active ? canEditDocument(active.ownerId, userId) : false;

  const request = useCallback(async (url: string, init?: RequestInit) => {
    const response = await fetch(url, { ...init, headers: { "Content-Type": "application/json", "x-demo-user": userId, ...init?.headers } });
    const data = await response.json() as Record<string, unknown>;
    if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "Something went wrong.");
    return data;
  }, [userId]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  }, []);

  const loadDocuments = useCallback(async () => {
    try {
      const data = await request("/api/documents");
      const rows = data.documents as DocumentRecord[];
      setDocuments(rows);
      setActiveId((current) => rows.some((row) => row.id === current) ? current : rows[0]?.id ?? null);
    } catch (error) { showToast(error instanceof Error ? error.message : "Could not load documents."); }
    finally { setLoading(false); }
  }, [request, showToast]);

  useEffect(() => {
    const task = window.setTimeout(() => void loadDocuments(), 0);
    return () => window.clearTimeout(task);
  }, [loadDocuments]);

  useEffect(() => {
    const closeMenu = () => setDocumentMenuId(null);
    const closeMenuWithEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    window.addEventListener("click", closeMenu);
    window.addEventListener("keydown", closeMenuWithEscape);
    return () => {
      window.removeEventListener("click", closeMenu);
      window.removeEventListener("keydown", closeMenuWithEscape);
    };
  }, []);

  useEffect(() => {
    if (editorRef.current && active) {
      const safeContent = sanitizeRichText(active.content);
      if (editorRef.current.innerHTML !== safeContent) editorRef.current.innerHTML = safeContent;
    }
  }, [activeId, active]);

  const save = useCallback(async (document: DocumentRecord) => {
    setSaveState("saving");
    try {
      const data = await request("/api/documents", { method: "PATCH", body: JSON.stringify({ id: document.id, title: document.title, content: sanitizeRichText(document.content) }) });
      const updated = data.document as DocumentRecord;
      setDocuments((rows) => rows.map((row) => row.id === updated.id ? updated : row));
      setSaveState("saved");
    } catch (error) { setSaveState("error"); showToast(error instanceof Error ? error.message : "Save failed."); }
  }, [request, showToast]);

  const queueSave = (document: DocumentRecord) => {
    setSaveState("unsaved");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => void save(document), 850);
  };

  const updateActive = (patch: Partial<DocumentRecord>) => {
    if (!active || !activeCanEdit) return;
    const next = { ...active, ...patch };
    setDocuments((rows) => rows.map((row) => row.id === active.id ? next : row));
    queueSave(next);
  };

  const createDocument = async (title = "Untitled document", content = starterContent) => {
    try {
      const data = await request("/api/documents", { method: "POST", body: JSON.stringify({ title, content }) });
      const document = data.document as DocumentRecord;
      setDocuments((rows) => [document, ...rows]);
      setActiveId(document.id);
      setSidebarOpen(false);
      showToast("Document created");
    } catch (error) { showToast(error instanceof Error ? error.message : "Could not create document."); }
  };

  const importFile = async (file: File) => {
    if (!/\.(txt|md|docx)$/i.test(file.name)) { showToast("Choose a .txt, .md, or .docx file."); return; }
    const isDocx = file.name.toLowerCase().endsWith(".docx");
    const maximumSize = isDocx ? 5_000_000 : 1_000_000;
    if (file.size > maximumSize) { showToast(`${isDocx ? "Word documents" : "Text files"} must be smaller than ${isDocx ? "5 MB" : "1 MB"}.`); return; }

    setImporting(true);
    try {
      const title = file.name.replace(/\.(txt|md|docx)$/i, "") || "Imported document";
      let content: string;
      if (isDocx) {
        const result = await convertDocxToHtml(await file.arrayBuffer());
        content = sanitizeRichText(result.html);
        if (!content.trim()) throw new Error("This Word document did not contain importable text.");
      } else {
        const text = await file.text();
        content = file.name.toLowerCase().endsWith(".md") ? markdownToHtml(text) : text.split(/\n\n+/).map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`).join("");
      }
      await createDocument(title, content || "<p></p>");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not import this file.");
    } finally {
      setImporting(false);
    }
  };

  const downloadDocument = (document: DocumentRecord, format: ExportFormat) => {
    const content = format === "md" ? richTextToMarkdown(document.content) : richTextToPlainText(document.content);
    const blob = new Blob([content], { type: format === "md" ? "text/markdown;charset=utf-8" : "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement("a");
    link.href = url;
    link.download = exportFilename(document.title, format);
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    showToast(`Downloaded ${format === "md" ? "Markdown" : "plain text"}`);
  };

  const runCommand = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    if (active && editorRef.current) updateActive({ content: editorRef.current.innerHTML });
  };

  const openHistory = async () => {
    if (!active) return;
    setHistoryOpen(true);
    try {
      const data = await request(`/api/documents/revisions?documentId=${encodeURIComponent(active.id)}`);
      setRevisions(data.revisions as Revision[]);
    } catch (error) { showToast(error instanceof Error ? error.message : "Could not load history."); }
  };

  const restoreRevision = async (revisionId: number) => {
    if (!active || !activeCanEdit) return;
    try {
      const data = await request("/api/documents/revisions", { method: "POST", body: JSON.stringify({ documentId: active.id, revisionId }) });
      const document = data.document as DocumentRecord;
      setDocuments((rows) => rows.map((row) => row.id === document.id ? document : row));
      setHistoryOpen(false);
      showToast("Version restored");
    } catch (error) { showToast(error instanceof Error ? error.message : "Could not restore version."); }
  };

  const share = async () => {
    if (!active) return;
    try {
      await request("/api/documents/share", { method: "POST", body: JSON.stringify({ documentId: active.id, userId: selectedShareUser }) });
      setShareOpen(false);
      showToast(`Shared with ${getDemoUser(selectedShareUser).name}`);
    } catch (error) { showToast(error instanceof Error ? error.message : "Could not share document."); }
  };

  const renameDocument = async (document: DocumentRecord) => {
    if (document.ownerId !== userId) return;
    const title = window.prompt("Rename document", document.title)?.trim();
    if (!title || title === document.title) return;
    try {
      const data = await request("/api/documents", { method: "PATCH", body: JSON.stringify({ id: document.id, title, content: document.content }) });
      const updated = data.document as DocumentRecord;
      setDocuments((rows) => rows.map((row) => row.id === updated.id ? updated : row));
      showToast("Document renamed");
    } catch (error) { showToast(error instanceof Error ? error.message : "Could not rename document."); }
  };

  const deleteDocumentFromMenu = async (document: DocumentRecord) => {
    if (document.ownerId !== userId || !window.confirm(`Delete "${document.title}"?`)) return;
    try {
      await request(`/api/documents?id=${encodeURIComponent(document.id)}`, { method: "DELETE" });
      const remaining = documents.filter((row) => row.id !== document.id);
      setDocuments(remaining);
      if (activeId === document.id) setActiveId(remaining[0]?.id ?? null);
      showToast("Document deleted");
    } catch (error) { showToast(error instanceof Error ? error.message : "Could not delete document."); }
  };

  const deleteDocument = async () => {
    if (!active || active.ownerId !== userId || !window.confirm(`Delete “${active.title}”?`)) return;
    try {
      await request(`/api/documents?id=${encodeURIComponent(active.id)}`, { method: "DELETE" });
      const remaining = documents.filter((row) => row.id !== active.id);
      setDocuments(remaining); setActiveId(remaining[0]?.id ?? null); showToast("Document deleted");
    } catch (error) { showToast(error instanceof Error ? error.message : "Could not delete document."); }
  };

  const filtered = documents.filter((document) => document.title.toLowerCase().includes(query.toLowerCase()));
  const owned = filtered.filter((document) => document.ownerId === userId);
  const shared = filtered.filter((document) => document.ownerId !== userId);

  return (
    <main className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand"><span className="brand-mark"><FileText size={19} /></span><span className="brand-copy"><strong>Folio</strong><small>Team workspace</small></span><button className="icon-button mobile-close" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar"><X size={19} /></button></div>
        <button className="new-document" onClick={() => void createDocument()}><Plus size={18} /> New document</button>
        <button className="import-button" onClick={() => fileRef.current?.click()} disabled={importing}>{importing ? <LoaderCircle className="spin" size={17} /> : <Import size={17} />} {importing ? "Importing…" : "Import file"} <span>.txt · .md · .docx</span></button>
        <input ref={fileRef} type="file" accept=".txt,.md,.docx,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void importFile(file); event.target.value = ""; }} />
        <div className="search"><Search size={16} /><input aria-label="Search documents" placeholder="Search documents" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        <nav className="document-nav" aria-label="Documents">
          <DocumentSection label="My documents" icon={<FolderOpen size={14} />} rows={owned} activeId={activeId} userId={userId} menuId={documentMenuId} onSelect={setActiveId} onToggleMenu={setDocumentMenuId} onRename={renameDocument} onDelete={deleteDocumentFromMenu} onDownload={downloadDocument} />
          <DocumentSection label="Shared with me" icon={<Users size={14} />} rows={shared} activeId={activeId} userId={userId} menuId={documentMenuId} onSelect={setActiveId} onToggleMenu={setDocumentMenuId} onRename={renameDocument} onDelete={deleteDocumentFromMenu} onDownload={downloadDocument} />
        </nav>
        <div className="sidebar-status"><span className="status-icon"><Cloud size={15} /></span><div><strong>Cloud workspace</strong><p>Changes persist automatically</p></div><span className="status-dot" aria-label="Connected" /></div>
      </aside>
      {sidebarOpen && <button className="sidebar-scrim" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar" />}

      <section className="workspace">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open sidebar"><Menu size={20} /></button>
          <div className="document-identity">
            {active ? <><input className="title-input" aria-label="Document title" value={active.title} readOnly={!activeCanEdit} onChange={(event) => updateActive({ title: event.target.value || "Untitled document" })} />{activeCanEdit ? <div className={`save-state save-${saveState}`}>{saveState === "saving" ? <LoaderCircle className="spin" size={13} /> : saveState === "saved" ? <Check size={13} /> : <Clock3 size={13} />}<span>{saveState === "saved" ? "Saved" : saveState === "saving" ? "Saving" : saveState === "error" ? "Save failed" : "Unsaved"}</span></div> : <div className="save-state view-only-state"><Lock size={13} /><span>View only</span></div>}</> : <span className="title-placeholder">Folio workspace</span>}
          </div>
          <div className="top-actions">
            {active && <div className="owner-chip"><UserAvatar userId={active.ownerId} small /><span>{activeCanEdit ? "Owned by you" : `View only · ${getDemoUser(active.ownerId).name}`}</span></div>}
            {active && <button className="secondary-button download-label" onClick={() => downloadDocument(active, "md")}><Download size={16} /> Download</button>}
            {active && <button className="secondary-button history-label" onClick={() => void openHistory()}><History size={16} /> History</button>}
            {active && <button className="share-button" onClick={() => setShareOpen(true)} disabled={active.ownerId !== userId}><Share2 size={16} /> Share</button>}
            <div className="account-wrap">
              <button className="account-button" onClick={() => setAccountOpen((open) => !open)} aria-expanded={accountOpen}><UserAvatar userId={userId} /><span>{getDemoUser(userId).name}</span><ChevronDown size={15} /></button>
              {accountOpen && <div className="account-menu"><p>Switch demo user</p>{demoUsers.map((user) => <button key={user.id} onClick={() => { setLoading(true); setUserId(user.id); setAccountOpen(false); setActiveId(null); }}><UserAvatar userId={user.id} small /><span><strong>{user.name}</strong><small>{user.email}</small></span>{user.id === userId && <Check size={15} />}</button>)}</div>}
            </div>
          </div>
        </header>

        {loading ? <div className="center-state"><LoaderCircle className="spin" size={28} /><p>Opening your workspace…</p></div> : active ? <>
          {activeCanEdit ? <div className="toolbar" role="toolbar" aria-label="Text formatting">
            <button onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand("undo")} aria-label="Undo"><Undo2 size={17} /></button>
            <button onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand("redo")} aria-label="Redo"><Redo2 size={17} /></button><span className="divider" />
            <button onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand("formatBlock", "h1")} aria-label="Heading 1"><Heading1 size={17} /></button>
            <button onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand("formatBlock", "h2")} aria-label="Heading 2"><Heading2 size={17} /></button><span className="divider" />
            <button onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand("bold")} aria-label="Bold"><Bold size={17} /></button>
            <button onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand("italic")} aria-label="Italic"><Italic size={17} /></button>
            <button onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand("underline")} aria-label="Underline"><Underline size={17} /></button><span className="divider" />
            <button onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand("insertUnorderedList")} aria-label="Bulleted list"><List size={18} /></button>
            <button onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand("insertOrderedList")} aria-label="Numbered list"><ListOrdered size={18} /></button>
            <div className="toolbar-spacer" /><button onClick={() => void deleteDocument()} disabled={active.ownerId !== userId} aria-label="Delete document"><Trash2 size={17} /></button>
          </div> : <div className="toolbar read-only-toolbar" role="status"><Lock size={16} /><span>View only — only {getDemoUser(active.ownerId).name} can edit this document.</span></div>}
          <div className="editor-stage">
            <div className="editor-paper">
              <div ref={editorRef} className={`editor ${activeCanEdit ? "" : "editor-read-only"}`} contentEditable={activeCanEdit} suppressContentEditableWarning role="textbox" aria-multiline="true" aria-readonly={!activeCanEdit} aria-label="Document content" onInput={(event) => updateActive({ content: event.currentTarget.innerHTML })} />
              <footer className="paper-footer"><span>{active.ownerId === userId ? "Owned by you" : `Shared by ${getDemoUser(active.ownerId).name}`}</span><span>Last edited {relativeTime(active.updatedAt)}</span></footer>
            </div>
          </div>
        </> : <div className="empty-state"><section className="empty-panel"><span className="empty-icon"><FilePlus2 size={28} /></span><p className="empty-eyebrow">Your workspace is ready</p><h1>Your next idea starts here.</h1><p className="empty-copy">Create a focused writing space or bring in a draft you already have.</p><div className="empty-actions"><button className="new-document" onClick={() => void createDocument()}><Plus size={18} /> New document</button><button className="secondary-button" onClick={() => fileRef.current?.click()}><Import size={17} /> Import file</button></div><p className="empty-hint">Import Word, Markdown, or plain text · Changes save automatically</p></section></div>}
      </section>

      {shareOpen && active && <Modal title="Share document" onClose={() => setShareOpen(false)}><p className="modal-intro">Give a teammate view access to <strong>{active.title}</strong>.</p><label className="field-label" htmlFor="share-user">Teammate</label><select id="share-user" value={selectedShareUser} onChange={(event) => setSelectedShareUser(event.target.value as DemoUserId)}>{demoUsers.filter((user) => user.id !== userId).map((user) => <option key={user.id} value={user.id}>{user.name} · {user.email}</option>)}</select><div className="permission-row"><span><Lock size={17} /> Can view</span><small>Shared documents are read-only for teammates.</small></div><div className="modal-actions"><button className="secondary-button" onClick={() => setShareOpen(false)}>Cancel</button><button className="share-button" onClick={() => void share()}><Share2 size={16} /> Share document</button></div></Modal>}
      {historyOpen && active && <div className="drawer-scrim" onClick={() => setHistoryOpen(false)}><aside className="history-drawer" onClick={(event) => event.stopPropagation()}><div className="drawer-head"><div><span>Version history</span><h2>{active.title}</h2></div><button className="icon-button" onClick={() => setHistoryOpen(false)} aria-label="Close history"><X size={19} /></button></div><div className="revision-list">{revisions.map((revision, index) => <article key={revision.id}><div><UserAvatar userId={revision.authorId} small /><span><strong>{index === 0 ? "Current version" : new Intl.DateTimeFormat("en", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(`${revision.createdAt}Z`))}</strong><small>Edited by {getDemoUser(revision.authorId).name}</small></span></div>{activeCanEdit && <button onClick={() => void restoreRevision(revision.id)} disabled={index === 0}>{index === 0 ? "Current" : "Restore"}</button>}</article>)}</div></aside></div>}
      {toast && <div className="toast"><Check size={16} />{toast}</div>}
    </main>
  );
}

type DocumentSectionProps = {
  label: string;
  icon: React.ReactNode;
  rows: DocumentRecord[];
  activeId: string | null;
  userId: string;
  menuId: string | null;
  onSelect: (id: string) => void;
  onToggleMenu: (id: string | null) => void;
  onRename: (document: DocumentRecord) => Promise<void>;
  onDelete: (document: DocumentRecord) => Promise<void>;
  onDownload: (document: DocumentRecord, format: ExportFormat) => void;
};

function DocumentSection({ label, icon, rows, activeId, userId, menuId, onSelect, onToggleMenu, onRename, onDelete, onDownload }: DocumentSectionProps) {
  return <section className="nav-section"><div className="nav-label">{icon}<span>{label}</span><small>{rows.length}</small></div>{rows.length ? rows.map((row) => <div className={row.id === activeId ? "document-row active" : "document-row"} key={row.id}>
    <button className="document-link" onClick={() => onSelect(row.id)}><FileText size={16} /><span><strong>{row.title}</strong><small>Edited {relativeTime(row.updatedAt)}</small></span></button>
    <button className="document-menu-trigger" aria-label={`Actions for ${row.title}`} aria-haspopup="menu" aria-expanded={menuId === row.id} onClick={(event) => { event.stopPropagation(); onToggleMenu(menuId === row.id ? null : row.id); }}><MoreHorizontal size={16} /></button>
    {menuId === row.id && <div className="document-menu" role="menu" onClick={(event) => event.stopPropagation()}>
      <button role="menuitem" onClick={() => { onSelect(row.id); onToggleMenu(null); }}><FileText size={15} /> Open</button>
      <button role="menuitem" onClick={() => { onToggleMenu(null); onDownload(row, "md"); }}><Download size={15} /> Download Markdown</button>
      <button role="menuitem" onClick={() => { onToggleMenu(null); onDownload(row, "txt"); }}><Download size={15} /> Download text</button>
      {row.ownerId === userId && <button role="menuitem" onClick={() => { onToggleMenu(null); void onRename(row); }}><Pencil size={15} /> Rename</button>}
      {row.ownerId === userId && <button className="danger" role="menuitem" onClick={() => { onToggleMenu(null); void onDelete(row); }}><Trash2 size={15} /> Delete</button>}
    </div>}
  </div>) : <p className="nav-empty">Nothing here yet</p>}</section>;
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return <div className="modal-scrim" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="modal" role="dialog" aria-modal="true" aria-label={title}><header><h2>{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button></header>{children}</section></div>;
}
