import { useEffect, useMemo, useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { openDB } from 'idb'
import { detectDocumentCorners, warpDocument, type Corners, type Point } from './opencv'

type Page = { id: string; dataUrl: string; name: string }
type Doc = { id: string; name: string; createdAt: string; updatedAt: string; pageCount: number; pdfBlob: Blob }

const DB = 'studyvault-web'
const STORE = 'documents'
const dbp = openDB(DB, 1, { upgrade(db) { if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' }) } })

async function listDocs(): Promise<Doc[]> { const db = await dbp; const all = await db.getAll(STORE); return all.sort((a: Doc, b: Doc) => b.updatedAt.localeCompare(a.updatedAt)) }
async function saveDoc(doc: Doc) { const db = await dbp; await db.put(STORE, doc) }
async function deleteDoc(id: string) { const db = await dbp; await db.delete(STORE, id) }
function uid(prefix: string) { return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}` }
async function fileToDataUrl(file: File): Promise<string> { return await new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(String(r.result)); r.onerror = () => reject(new Error('Lecture fichier impossible')); r.readAsDataURL(file) }) }
function loadImage(src: string): Promise<HTMLImageElement> { return new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = () => reject(new Error('Image invalide')); img.src = src }) }
async function rotateDataUrl(src: string): Promise<string> { const img = await loadImage(src); const canvas = document.createElement('canvas'); canvas.width = img.height; canvas.height = img.width; const ctx = canvas.getContext('2d')!; ctx.translate(canvas.width / 2, canvas.height / 2); ctx.rotate(Math.PI / 2); ctx.drawImage(img, -img.width / 2, -img.height / 2); return canvas.toDataURL('image/jpeg', 0.9) }
async function cropDataUrl(src: string, pct: {top:number;bottom:number;left:number;right:number}): Promise<string> { const img = await loadImage(src); const sx = img.width * (pct.left / 100); const sy = img.height * (pct.top / 100); const sw = img.width * (1 - (pct.left + pct.right) / 100); const sh = img.height * (1 - (pct.top + pct.bottom) / 100); if (sw < 20 || sh < 20) throw new Error('Recadrage trop important'); const canvas = document.createElement('canvas'); canvas.width = Math.round(sw); canvas.height = Math.round(sh); const ctx = canvas.getContext('2d')!; ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height); return canvas.toDataURL('image/jpeg', 0.92) }
async function dataUrlToBytes(dataUrl: string): Promise<Uint8Array> { const res = await fetch(dataUrl); return new Uint8Array(await res.arrayBuffer()) }
async function buildPdf(pages: Page[]): Promise<Blob> { const pdf = await PDFDocument.create(); for (const page of pages) { const bytes = await dataUrlToBytes(page.dataUrl); const img = page.dataUrl.startsWith('data:image/png') ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes); const p = pdf.addPage([img.width, img.height]); p.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height }) } const out = await pdf.save(); return new Blob([out as Uint8Array<ArrayBuffer>], { type: 'application/pdf' }) }

function dist(a:Point,b:Point){ return Math.hypot(a.x-b.x,a.y-b.y) }
function cornersClose(a:Corners,b:Corners, tol:number){ return dist(a.tl,b.tl)<tol && dist(a.tr,b.tr)<tol && dist(a.br,b.br)<tol && dist(a.bl,b.bl)<tol }

export default function App() {
  const [docs, setDocs] = useState<Doc[]>([])
  const [query, setQuery] = useState('')
  const [pages, setPages] = useState<Page[]>([])
  const [name, setName] = useState('')
  const [cameraOn, setCameraOn] = useState(false)
  const [status, setStatus] = useState('Prêt. 100% local/offline après installation.')
  const [crop, setCrop] = useState({ top: 5, bottom: 5, left: 5, right: 5 })
  const [liveCorners, setLiveCorners] = useState<Corners | null>(null)
  const [autoCapture, setAutoCapture] = useState(true)
  const [pendingCapture, setPendingCapture] = useState<{dataUrl:string; corners:Corners|null} | null>(null)
  const [editCorners, setEditCorners] = useState<Corners | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const overlayRef = useRef<HTMLCanvasElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const detectTimer = useRef<number | null>(null)
  const stableRef = useRef<{corners:Corners; count:number} | null>(null)
  const lastCaptureAt = useRef(0)
  const detectingRef = useRef(false)

  const refresh = async () => setDocs(await listDocs())
  useEffect(() => { refresh() }, [])
  useEffect(() => () => { streamRef.current?.getTracks().forEach(t => t.stop()); if(detectTimer.current) window.clearInterval(detectTimer.current) }, [])

  const filtered = useMemo(() => { const q = query.trim().toLowerCase(); return q ? docs.filter(d => d.name.toLowerCase().includes(q)) : docs }, [docs, query])

  const drawOverlay = (corners: Corners | null, videoW:number, videoH:number) => {
    const c = overlayRef.current; const v = videoRef.current; if(!c||!v) return
    c.width = v.clientWidth; c.height = v.clientHeight
    const ctx = c.getContext('2d')!; ctx.clearRect(0,0,c.width,c.height)
    if(!corners) return
    const sx = c.width / videoW; const sy = c.height / videoH
    const pts = [corners.tl,corners.tr,corners.br,corners.bl]
    ctx.beginPath(); ctx.moveTo(pts[0].x*sx, pts[0].y*sy)
    for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i].x*sx, pts[i].y*sy)
    ctx.closePath(); ctx.strokeStyle = '#DDAA39'; ctx.lineWidth = 3; ctx.stroke()
    ctx.fillStyle = 'rgba(221,170,57,0.15)'; ctx.fill()
    for(const p of pts){ ctx.beginPath(); ctx.arc(p.x*sx,p.y*sy,7,0,Math.PI*2); ctx.fillStyle='#DDAA39'; ctx.fill() }
  }

  const startDetectionLoop = () => {
    if (detectTimer.current) window.clearInterval(detectTimer.current)
    detectTimer.current = window.setInterval(async () => {
      const video = videoRef.current
      if (!video || detectingRef.current || video.readyState < 2) return
      detectingRef.current = true
      try {
        const canvas = document.createElement('canvas')
        const w = 640; const h = Math.round((video.videoHeight || 720) * (w / (video.videoWidth || 1280)))
        canvas.width = w; canvas.height = h
        const ctx = canvas.getContext('2d')!
        ctx.drawImage(video, 0, 0, w, h)
        const corners = await detectDocumentCorners(canvas)
        // scale corners back to video coords
        const scaled = corners ? {
          tl:{x:corners.tl.x * ((video.videoWidth||1280)/w), y:corners.tl.y*((video.videoHeight||720)/h)},
          tr:{x:corners.tr.x * ((video.videoWidth||1280)/w), y:corners.tr.y*((video.videoHeight||720)/h)},
          br:{x:corners.br.x * ((video.videoWidth||1280)/w), y:corners.br.y*((video.videoHeight||720)/h)},
          bl:{x:corners.bl.x * ((video.videoWidth||1280)/w), y:corners.bl.y*((video.videoHeight||720)/h)},
        } : null
        setLiveCorners(scaled)
        drawOverlay(scaled, video.videoWidth || 1280, video.videoHeight || 720)
        if (scaled) {
          const tol = Math.max(20, (video.videoWidth||1280) * 0.02)
          if (stableRef.current && cornersClose(stableRef.current.corners, scaled, tol)) stableRef.current.count += 1
          else stableRef.current = { corners: scaled, count: 1 }
          if (autoCapture && stableRef.current.count >= 8 && Date.now() - lastCaptureAt.current > 4000) {
            lastCaptureAt.current = Date.now(); stableRef.current = null
            await doCapture(scaled)
          }
        } else {
          stableRef.current = null
        }
      } catch { /* ignore frame */ } finally { detectingRef.current = false }
    }, 500)
  }

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
      streamRef.current = stream
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play() }
      setCameraOn(true); setStatus('Caméra active. Détection automatique en cours (si document visible).')
      startDetectionLoop()
    } catch (e: any) { setStatus(`Caméra indisponible: ${e?.message ?? 'erreur'}`) }
  }

  const stopCamera = () => {
    if (detectTimer.current) { window.clearInterval(detectTimer.current); detectTimer.current = null }
    streamRef.current?.getTracks().forEach(t => t.stop()); streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setCameraOn(false); setLiveCorners(null); stableRef.current = null
  }

  const doCapture = async (corners: Corners | null) => {
    const video = videoRef.current; if (!video) return
    const canvas = document.createElement('canvas'); canvas.width = video.videoWidth || 1280; canvas.height = video.videoHeight || 720
    const ctx = canvas.getContext('2d')!; ctx.drawImage(video, 0, 0)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.94)
    setPendingCapture({ dataUrl, corners })
    setEditCorners(corners)
    setStatus(corners ? 'Document détecté. Ajuste les coins puis confirme.' : 'Capture faite. Ajuste les coins manuellement si besoin.')
  }

  const confirmPending = async () => {
    if (!pendingCapture) return
    let finalData = pendingCapture.dataUrl
    if (editCorners) {
      try {
        const img = await loadImage(pendingCapture.dataUrl)
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d')!.drawImage(img,0,0)
        finalData = await warpDocument(c, editCorners)
      } catch (e:any) { setStatus('Correction perspective impossible: ' + (e?.message ?? '')); return }
    }
    setPages(p => [...p, { id: uid('page'), dataUrl: finalData, name: `Page ${p.length + 1}` }])
    setPendingCapture(null); setEditCorners(null); setStatus('Page ajoutée.')
  }

  const captureManual = async () => { await doCapture(liveCorners) }

  const onImport = async (file?: File | null) => { if (!file) return; const dataUrl = await fileToDataUrl(file); setPages(p => [...p, { id: uid('page'), dataUrl, name: file.name }]) }
  const rotatePage = async (id: string) => { const page = pages.find(p => p.id === id); if (!page) return; const dataUrl = await rotateDataUrl(page.dataUrl); setPages(p => p.map(x => x.id === id ? { ...x, dataUrl } : x)) }
  const cropPage = async (id: string) => { const page = pages.find(p => p.id === id); if (!page) return; try { const dataUrl = await cropDataUrl(page.dataUrl, crop); setPages(p => p.map(x => x.id === id ? { ...x, dataUrl } : x)) } catch (e: any) { setStatus(e?.message ?? 'Recadrage impossible') } }
  const move = (id: string, dir: -1|1) => { setPages(prev => { const i=prev.findIndex(p=>p.id===id); const j=i+dir; if(i<0||j<0||j>=prev.length) return prev; const copy=[...prev]; const [it]=copy.splice(i,1); copy.splice(j,0,it); return copy }) }
  const removePage = (id: string) => setPages(p => p.filter(x => x.id !== id))

  const exportPdf = async () => {
    if (pages.length === 0) { setStatus('Ajoute au moins une page.'); return }
    const pdfBlob = await buildPdf(pages)
    const id = uid('doc'); const now = new Date().toISOString()
    const doc: Doc = { id, name: name.trim() || `Scan ${new Date().toLocaleString()}`, createdAt: now, updatedAt: now, pageCount: pages.length, pdfBlob }
    await saveDoc(doc)
    const a = document.createElement('a'); a.href = URL.createObjectURL(pdfBlob); a.download = `${doc.name}.pdf`; a.click(); URL.revokeObjectURL(a.href)
    setPages([]); setName(''); setStatus('PDF généré et enregistré localement.'); await refresh()
  }

  const openDoc = (doc: Doc) => { const a = document.createElement('a'); a.href = URL.createObjectURL(doc.pdfBlob); a.download = `${doc.name}.pdf`; a.click(); URL.revokeObjectURL(a.href) }
  const removeDoc = async (id: string) => { await deleteDoc(id); await refresh() }

  const setCorner = (key: keyof Corners, axis:'x'|'y', value:number) => {
    setEditCorners(prev => prev ? ({ ...prev, [key]: { ...prev[key], [axis]: value } }) : prev)
  }

  return (
    <div className="app">
      <div className="header">
        <div className="brand">
          <img className="logoMark" src="/icons/icon.svg" alt="StudyVault" />
          <div className="wordmark">Study<span>Vault</span></div>
        </div>
        <button className="gear" aria-label="Paramètres">⚙︎</button>
      </div>

      <div className="greeting">
        <h1>Bonjour 👋</h1>
        <p>Prêt pour tes études ?</p>
      </div>

      <div className="searchRow">
        <div className="searchWrap">
          <span className="searchIcon">⌕</span>
          <input className="search" type="text" placeholder="Rechercher un document..." value={query} onChange={e => setQuery(e.target.value)} />
          <span className="filterIcon">☰</span>
        </div>
      </div>

      <div className="heroCard">
        <div>
          <div className="heroEyebrow">SCANNER</div>
          <h2>Numériser un document</h2>
          <p>Transforme tes TD et TP en PDF en quelques secondes.</p>
          <button className="heroAction" onClick={cameraOn ? stopCamera : startCamera}>{cameraOn ? 'Fermer le scanner →' : 'Ouvrir le scanner →'}</button>
        </div>
        <div className="heroArt"><div className="heroDoc"><div className="heroLine l1"></div><div className="heroLine l2"></div><div className="heroLine l3"></div><div className="heroCorner tl"></div><div className="heroCorner tr"></div><div className="heroCorner bl"></div><div className="heroCorner br"></div></div><div className="heroBadge">⌾</div></div>
      </div>

      <div className="sectionHead"><h3>Actions rapides</h3></div>
      <div className="quickGrid">
        <label className="actionCard" style={{cursor:'pointer'}}>
          <div className="actionIcon">📄</div><strong>Importer PDF / image</strong><span>Depuis fichiers</span>
          <input type="file" accept="image/*" hidden onChange={e => onImport(e.target.files?.[0])} />
        </label>
        <button className="actionCard" onClick={exportPdf}>
          <div className="actionIcon">＋</div><strong>Exporter le scan</strong><span>Créer un PDF local</span>
        </button>
      </div>

      {status && <div className="notice">{status}</div>}

      {(cameraOn || pendingCapture) && (
        <div className="panel">
          <h3>Scanner</h3>
          {cameraOn && (
            <div className="videoWrap">
              <video ref={videoRef} playsInline muted />
              <canvas ref={overlayRef} className="overlay" />
            </div>
          )}
          <div className="toolbar">
            <label className="small" style={{display:'flex',alignItems:'center',gap:8}}><input type="checkbox" checked={autoCapture} onChange={e=>setAutoCapture(e.target.checked)} /> Auto-capture (stable)</label>
            <button className="secondary" onClick={captureManual} disabled={!cameraOn}>Capturer manuelle</button>
            <input type="text" placeholder="Nom du document" value={name} onChange={e => setName(e.target.value)} />
          </div>

          {pendingCapture && (
            <div style={{marginTop:14}}>
              <img className="preview" src={pendingCapture.dataUrl} alt="capture" />
              {editCorners && <div className="small" style={{marginTop:8}}>Coins détectés (ajustables). Confirmer applique la correction perspective.</div>}
              {editCorners && (
                <div className="grid" style={{marginTop:10}}>
                  {(['tl','tr','br','bl'] as const).map(k => (
                    <div key={k} className="row"><strong style={{width:28}}>{k.toUpperCase()}</strong>
                      <label className="small">x <input type="text" value={Math.round(editCorners[k].x)} onChange={e=>setCorner(k,'x',Number(e.target.value)||0)} style={{width:80}} /></label>
                      <label className="small">y <input type="text" value={Math.round(editCorners[k].y)} onChange={e=>setCorner(k,'y',Number(e.target.value)||0)} style={{width:80}} /></label>
                    </div>
                  ))}
                </div>
              )}
              <div className="toolbar">
                <button className="primary" onClick={confirmPending}>Confirmer</button>
                <button className="secondary" onClick={() => { setPendingCapture(null); setEditCorners(null); }}>Annuler</button>
                <button className="secondary" onClick={() => setEditCorners(null)}>Sans correction perspective</button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="sectionHead"><h3>Pages du scan</h3><span className="small">{pages.length} page(s)</span></div>
      {pages.length > 0 && <div className="toolbar"><span className="small">Marge recadrage %</span>{(['top','bottom','left','right'] as const).map(k => (<label key={k} className="small">{k}<input type="text" value={crop[k]} onChange={e => setCrop(c => ({...c, [k]: Number(e.target.value.replace(/[^0-9]/g,'')) || 0}))} style={{width:56,marginLeft:6}} /></label>))}</div>}
      {pages.length === 0 ? <div className="empty">Aucune page. Ouvre le scanner ou importe une image.</div> : (
        <div className="pages">
          {pages.map((p, i) => (
            <div className="page" key={p.id}>
              <img src={p.dataUrl} alt={p.name} />
              <div style={{fontWeight:600, marginTop:8}}>Page {i+1}</div>
              <div className="row" style={{marginTop:8}}>
                <button className="smallBtn" onClick={() => move(p.id,-1)}>↑</button>
                <button className="smallBtn" onClick={() => move(p.id,1)}>↓</button>
                <button className="smallBtn" onClick={() => rotatePage(p.id)}>Pivoter</button>
                <button className="smallBtn" onClick={() => cropPage(p.id)}>Recadrer</button>
                <button className="smallBtn dangerBtn" onClick={() => removePage(p.id)}>Supprimer</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="sectionHead"><h3>Documents récents</h3><span className="small">Tout voir</span></div>
      <div className="list">
        {filtered.map(d => (
          <div className="docRow" key={d.id}>
            <div className="pdfBadge">PDF</div>
            <div className="docMeta"><div className="docName">{d.name}</div><div className="docSub">{d.pageCount} page(s) · {new Date(d.updatedAt).toLocaleString()}</div></div>
            <div className="rowActions">
              <button className="smallBtn" onClick={() => openDoc(d)}>Ouvrir</button>
              <button className="smallBtn dangerBtn" onClick={() => removeDoc(d.id)}>Supprimer</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="empty">Aucun document.</div>}
      </div>

      <div className="bottomNav">
        <div className="navItem active"><div className="ico">⌂</div><div>Accueil</div><div className="navDot"></div></div>
        <div className="navItem"><div className="ico">▣</div><div>Modules</div><div className="navDot"></div></div>
        <div className="navItem"><div className="ico">⌕</div><div>Recherche</div><div className="navDot"></div></div>
        <div className="navItem"><div className="ico">☆</div><div>Favoris</div><div className="navDot"></div></div>
        <div className="navItem"><div className="ico">⚙</div><div>Paramètres</div><div className="navDot"></div></div>
      </div>
    </div>
  )
}
