"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { sb, configured, BUCKET, TEACHER_NAME, SCHOOL_NAME, CLASSES } from "../lib/supabase";

const fmtSize = b => (!b ? "" : b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB");
const fmtDate = d => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const ext = name => { const m = (name || "").split(".").pop().toUpperCase(); return m.length > 4 ? "FILE" : m; };
const publicUrl = (path, opts) => sb.storage.from(BUCKET).getPublicUrl(path, opts).data.publicUrl;

export default function Home() {
  const [notes, setNotes] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [selected, setSelected] = useState("all");
  const [q, setQ] = useState("");
  const [isTeacher, setIsTeacher] = useState(false);
  const [loadError, setLoadError] = useState("");
  const loginRef = useRef(null);

  async function loadNotes() {
    if (!sb) { setLoaded(true); return; }
    const { data, error } = await sb.from("notes").select("*").order("created_at", { ascending: false });
    if (error) setLoadError("Could not load notes. Please refresh and try again.");
    else { setNotes(data); setLoadError(""); }
    setLoaded(true);
  }

  useEffect(() => {
    const readHash = () => { const m = location.hash.match(/^#class-(\d+)$/); setSelected(m ? m[1] : "all"); };
    readHash();
    window.addEventListener("hashchange", readHash);
    loadNotes();
    let sub;
    if (sb) {
      sb.auth.getSession().then(({ data }) => setIsTeacher(!!data.session));
      sub = sb.auth.onAuthStateChange((_e, s) => setIsTeacher(!!s)).data.subscription;
    }
    return () => { window.removeEventListener("hashchange", readHash); sub && sub.unsubscribe(); };
  }, []);

  function pick(key) {
    setSelected(String(key));
    history.replaceState(null, "", key === "all" ? location.pathname : "#class-" + key);
  }

  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    return notes.filter(n => (selected === "all" || String(n.class_num) === String(selected)) && (!s || n.title.toLowerCase().includes(s)));
  }, [notes, selected, q]);

  async function removeNote(n) {
    if (!confirm(`Delete "${n.title}"? Students will no longer see it.`)) return;
    const r = await sb.from("notes").delete().eq("id", n.id);
    if (r.error) { alert("Could not delete: " + r.error.message); return; }
    await sb.storage.from(BUCKET).remove([n.file_path]);
    loadNotes();
  }

  return (
    <>
      <header className="top">
        <svg className="leaf-bg" viewBox="0 0 100 100" aria-hidden="true"><path fill="#fff" d="M90 8C45 8 12 30 12 68c0 6 1 12 4 18l-8 8 6 4 8-8c6 3 12 4 18 4 38 0 60-33 50-84zM30 78c10-22 26-38 46-48-16 14-28 30-34 52-4-1-8-2-12-4z" /></svg>
        <div className="wrap">
          <div className="bar">
            <span className="brand">{SCHOOL_NAME}</span>
            {!isTeacher && (
              <button className="btn ghost small" type="button" onClick={() => configured ? loginRef.current.showModal() : alert("Finish the setup first (see README.md).")}>Teacher login</button>
            )}
          </div>
          <h1>KSR Notes</h1>
          <p>Biology notes for classes 6 to 10, shared by {TEACHER_NAME}. Pick your class, then open or download the notes.</p>
        </div>
      </header>

      <main className="wrap">
        {!configured && <div className="setup">Setup needed: add your Supabase keys as environment variables. Steps are in README.md.</div>}

        {isTeacher && <UploadPanel onDone={(cls) => { pick(cls); loadNotes(); }} />}

        <h2 className="sr">Choose a class</h2>
        <ul className="classes">
          {["all", ...CLASSES].map(c => {
            const count = c === "all" ? notes.length : notes.filter(n => n.class_num === c).length;
            return (
              <li key={c}>
                <button type="button" aria-pressed={String(selected) === String(c)} onClick={() => pick(c)}>
                  <span className="n">{c === "all" ? "All" : "Class " + c}</span>
                  <span className="c">{count} {count === 1 ? "note" : "notes"}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="tools">
          <input type="search" placeholder="Search notes by title" aria-label="Search notes by title" value={q} onChange={e => setQ(e.target.value)} />
          <span className="count" aria-live="polite">{items.length} {items.length === 1 ? "note" : "notes"}</span>
        </div>

        <div className="list" aria-live="polite">
          {loadError && <div className="empty"><strong>Something went wrong</strong>{loadError}</div>}
          {!loadError && loaded && items.length === 0 && (
            <div className="empty">
              <strong>{q ? "No notes match your search" : "No notes here yet"}</strong>
              {q ? "Try a different word." : "Check back soon. New notes appear here as soon as they are uploaded."}
            </div>
          )}
          {items.map(n => (
            <article className="note" key={n.id}>
              <div className="badge">{ext(n.file_name)}</div>
              <div>
                <h3>{n.title}</h3>
                {n.description && <p className="desc">{n.description}</p>}
                <div className="meta"><span className="tag">Class {n.class_num}</span>{[fmtDate(n.created_at), fmtSize(n.file_size)].filter(Boolean).join(" • ")}</div>
                <div className="actions">
                  <a className="btn small" href={publicUrl(n.file_path)} target="_blank" rel="noopener noreferrer">Open</a>
                  <a className="btn small ghost" href={publicUrl(n.file_path, { download: n.file_name || true })}>Download</a>
                  {isTeacher && <button type="button" className="btn small danger" onClick={() => removeNote(n)}>Delete</button>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      <footer>Everyone can read and download notes. Only the teacher can add or remove them.</footer>
      <LoginDialog dlgRef={loginRef} />
    </>
  );
}

function LoginDialog({ dlgRef }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setMsg("");
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password: pass });
    setBusy(false);
    if (error) { setMsg("Wrong email or password."); return; }
    setPass(""); dlgRef.current.close();
  }

  return (
    <dialog ref={dlgRef}>
      <form onSubmit={submit}>
        <h2>Teacher login</h2>
        <p style={{ margin: "0 0 14px", color: "var(--muted)" }}>Only the teacher can sign in.</p>
        <div className="field"><label htmlFor="liEmail">Email</label><input id="liEmail" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></div>
        <div className="field"><label htmlFor="liPass">Password</label><input id="liPass" type="password" autoComplete="current-password" required value={pass} onChange={e => setPass(e.target.value)} /></div>
        <p className="msg err" role="alert">{msg}</p>
        <div className="row" style={{ marginTop: 8 }}>
          <button className="btn" type="submit" disabled={busy}>Log in</button>
          <button className="btn ghost" type="button" style={{ color: "var(--ink)" }} onClick={() => dlgRef.current.close()}>Cancel</button>
        </div>
      </form>
    </dialog>
  );
}

function UploadPanel({ onDone }) {
  const [cls, setCls] = useState("");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ t: "", k: "" });
  const fileRef = useRef(null);

  async function submit(e) {
    e.preventDefault();
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) { setMsg({ t: "File is larger than 50 MB. Please compress it and try again.", k: "err" }); return; }
    const n = Number(cls);
    const path = `class-${n}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]+/g, "_")}`;
    setBusy(true); setMsg({ t: "Uploading… please wait.", k: "" });
    const up = await sb.storage.from(BUCKET).upload(path, file, { contentType: file.type || "application/octet-stream" });
    if (up.error) { setBusy(false); setMsg({ t: "Upload failed: " + up.error.message, k: "err" }); return; }
    const ins = await sb.from("notes").insert({
      class_num: n, title: title.trim(), description: desc.trim() || null,
      file_path: path, file_name: file.name, file_type: file.type, file_size: file.size
    });
    setBusy(false);
    if (ins.error) { await sb.storage.from(BUCKET).remove([path]); setMsg({ t: "Could not save the note: " + ins.error.message, k: "err" }); return; }
    setMsg({ t: "Uploaded. Students can see it now.", k: "ok" });
    setCls(""); setTitle(""); setDesc(""); setFile(null); if (fileRef.current) fileRef.current.value = "";
    onDone(n);
  }

  return (
    <section className="panel" aria-labelledby="upTitle">
      <h2 id="upTitle">Upload a new note</h2>
      <form onSubmit={submit}>
        <div className="grid2">
          <div className="field">
            <label htmlFor="upClass">Class</label>
            <select id="upClass" required value={cls} onChange={e => setCls(e.target.value)}>
              <option value="" disabled>Choose class</option>
              {CLASSES.map(c => <option key={c} value={c}>Class {c}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="upTitleIn">Title</label>
            <input id="upTitleIn" type="text" maxLength={120} placeholder="e.g. Chapter 3: Cell structure" required value={title} onChange={e => setTitle(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="upDesc">Short description (optional)</label>
          <textarea id="upDesc" rows={2} maxLength={300} value={desc} onChange={e => setDesc(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="upFile">File (PDF, image, Word, PowerPoint — up to 50 MB)</label>
          <input id="upFile" ref={fileRef} type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.webp" required onChange={e => setFile(e.target.files[0] || null)} />
        </div>
        <div className="row">
          <button className="btn" type="submit" disabled={busy}>Upload note</button>
          <button className="btn ghost small" type="button" style={{ color: "var(--ink)" }} onClick={() => sb.auth.signOut()}>Log out</button>
        </div>
        <p className={"msg " + msg.k} role="status">{msg.t}</p>
      </form>
    </section>
  );
}
