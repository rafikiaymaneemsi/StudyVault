import cvModule from '@techstark/opencv-js'

let ready: Promise<any> | null = null

export async function getCv(): Promise<any> {
  if (!ready) {
    ready = (async () => {
      let cv: any = cvModule as any
      if (cv instanceof Promise) cv = await cv
      if (cv.Mat) return cv
      await new Promise<void>((resolve) => { cv.onRuntimeInitialized = () => resolve() })
      return cv
    })()
  }
  return ready
}

export type Point = {x:number;y:number}
export type Corners = { tl:Point; tr:Point; br:Point; bl:Point }

export async function detectDocumentCorners(source: HTMLCanvasElement | HTMLImageElement): Promise<Corners | null> {
  const cv = await getCv()
  const src = cv.imread(source)
  try {
    const maxDim = 900
    const scale = Math.min(1, maxDim / Math.max(src.cols, src.rows))
    const small = new cv.Mat()
    if (scale < 1) cv.resize(src, small, new cv.Size(Math.round(src.cols * scale), Math.round(src.rows * scale)), 0, 0, cv.INTER_AREA)
    else src.copyTo(small)
    const gray = new cv.Mat(); cv.cvtColor(small, gray, cv.COLOR_RGBA2GRAY)
    const blur = new cv.Mat(); cv.GaussianBlur(gray, blur, new cv.Size(5,5), 0)
    const edges = new cv.Mat(); cv.Canny(blur, edges, 50, 150)
    const kernel = cv.getStructuringElement(cv.MORPH_RECT, new cv.Size(3,3))
    cv.dilate(edges, edges, kernel); kernel.delete()
    const contours = new cv.MatVector(); const hierarchy = new cv.Mat()
    cv.findContours(edges, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)
    let best: any = null; let bestArea = 0
    const imgArea = small.cols * small.rows
    for (let i=0;i<contours.size();i++){
      const cnt = contours.get(i)
      const peri = cv.arcLength(cnt, true)
      const approx = new cv.Mat()
      cv.approxPolyDP(cnt, approx, 0.02 * peri, true)
      if (approx.rows === 4 && cv.isContourConvex(approx)) {
        const area = cv.contourArea(approx)
        if (area > imgArea * 0.15 && area > bestArea) { if (best) best.delete(); best = approx; bestArea = area } else { approx.delete() }
      } else approx.delete()
      cnt.delete()
    }
    let result: Corners | null = null
    if (best) {
      const pts = [] as {x:number;y:number}[]
      for (let i=0;i<4;i++) pts.push({ x: best.intPtr(i,0)[0] / scale, y: best.intPtr(i,0)[1] / scale })
      pts.sort((a,b)=>(a.x+a.y)-(b.x+b.y))
      const tl = pts[0], br = pts[3]
      const mid = pts.slice(1,3).sort((a,b)=>a.x-b.x)
      const bl = mid[0], tr = mid[1]
      result = { tl, tr, br, bl }
      best.delete()
    }
    small.delete(); gray.delete(); blur.delete(); edges.delete(); contours.delete(); hierarchy.delete()
    return result
  } finally {
    src.delete()
  }
}

export async function warpDocument(source: HTMLCanvasElement, corners: Corners): Promise<string> {
  const cv = await getCv()
  const src = cv.imread(source)
  try {
    const wTop = Math.hypot(corners.tr.x-corners.tl.x, corners.tr.y-corners.tl.y)
    const wBottom = Math.hypot(corners.br.x-corners.bl.x, corners.br.y-corners.bl.y)
    const hLeft = Math.hypot(corners.bl.x-corners.tl.x, corners.bl.y-corners.tl.y)
    const hRight = Math.hypot(corners.br.x-corners.tr.x, corners.br.y-corners.tr.y)
    const dstW = Math.max(Math.round(wTop), Math.round(wBottom))
    const dstH = Math.max(Math.round(hLeft), Math.round(hRight))
    const srcPts = cv.matFromArray(4,1,cv.CV_32FC2,[corners.tl.x,corners.tl.y,corners.tr.x,corners.tr.y,corners.br.x,corners.br.y,corners.bl.x,corners.bl.y])
    const dstPts = cv.matFromArray(4,1,cv.CV_32FC2,[0,0,dstW-1,0,dstW-1,dstH-1,0,dstH-1])
    const M = cv.getPerspectiveTransform(srcPts, dstPts)
    const dst = new cv.Mat()
    cv.warpPerspective(src, dst, M, new cv.Size(dstW, dstH))
    const out = document.createElement('canvas')
    cv.imshow(out, dst)
    srcPts.delete(); dstPts.delete(); M.delete(); dst.delete()
    return out.toDataURL('image/jpeg', 0.92)
  } finally { src.delete() }
}

