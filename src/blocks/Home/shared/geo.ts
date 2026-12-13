/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * World map loading, the interactive globe and the small country maps.
 * Ported from the original index.html. Like the original, the world shapes and d3 are
 * loaded from public CDNs at runtime (echarts world map + d3), so no extra npm packages.
 * Browser-only: import this from client components.
 */

const WORLD_SRC = 'https://cdn.jsdelivr.net/npm/echarts@4.9.0/map/js/world.js'
const D3_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js'
const D = Math.PI / 180

type Point = [number, number]
type Ring = Point[]
type Polygon = Ring[]

export type Feature = {
  n: string
  p: Polygon[]
  g: { type: 'MultiPolygon'; coordinates: Polygon[] }
}

export type World = { F: Feature[]; d3: any }

export type GlobeItem = {
  name: string
  lon: number
  lat: number
  /** Index of the matching world feature, or -1 */
  f: number
  im: HTMLImageElement | null
}

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const s = document.createElement('script')
    s.src = src
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => reject(new Error(`Could not load ${src}`))
    document.head.appendChild(s)
  })
}

function decode(W: any): Feature[] {
  const K = W.UTF8Scale || 1024
  const dec = (s: string, o?: number[]): Ring => {
    if (!o || typeof s !== 'string') return []
    let a = o[0]
    let b = o[1]
    const r: Ring = []
    for (let i = 0; i < s.length; i += 2) {
      let u = s.charCodeAt(i) - 64
      let v = s.charCodeAt(i + 1) - 64
      u = (u >> 1) ^ -(u & 1)
      v = (v >> 1) ^ -(v & 1)
      a += u
      b += v
      r.push([a / K, b / K])
    }
    return r
  }

  return (W.features as any[])
    .map((f) => {
      const g = f.geometry || {}
      const o = g.encodeOffsets || []
      const cs = g.coordinates || []
      let p: Polygon[] =
        g.type === 'Polygon'
          ? [cs.map((s: string, i: number) => dec(s, o[i]))]
          : cs.map((pl: string[], j: number) => pl.map((s, i) => dec(s, (o[j] || [])[i])))
      p = p.map((pl) => pl.filter((r) => r.length > 3)).filter((pl) => pl.length)
      p.forEach((pl) => {
        pl.forEach((r, i) => {
          const a = r[0]
          const b = r[r.length - 1]
          if (a[0] !== b[0] || a[1] !== b[1]) r.push([a[0], a[1]])
          let s = 0
          for (let j = 0; j < r.length - 1; j++) s += r[j][0] * r[j + 1][1] - r[j + 1][0] * r[j][1]
          if (i ? s < 0 : s > 0) r.reverse()
        })
      })
      return { n: (f.properties || {}).name || '', p, g: { type: 'MultiPolygon', coordinates: p } }
    })
    .filter((f) => f.p.length) as Feature[]
}

let worldPromise: Promise<World> | null = null

/** Loads the world map and d3 once per page. Resolves even if a CDN fails (globe then shows ocean only). */
export function loadWorld(): Promise<World> {
  if (worldPromise) return worldPromise

  worldPromise = (async () => {
    const w = window as any
    if (!w.__cgeWorld) {
      const previous = w.echarts
      w.echarts = {
        ...(previous || {}),
        registerMap: (name: string, geo: any) => {
          w.__cgeWorld = geo
          previous?.registerMap?.(name, geo)
        },
      }
      await Promise.allSettled([loadScript(WORLD_SRC), w.d3 ? null : loadScript(D3_SRC)])
      if (previous) w.echarts = previous
    } else if (!w.d3) {
      await loadScript(D3_SRC).catch(() => undefined)
    }

    let F: Feature[] = []
    try {
      F = w.__cgeWorld ? decode(w.__cgeWorld) : []
    } catch {
      F = []
    }
    return { F, d3: w.d3 || null }
  })()

  return worldPromise
}

/** Point in polygon (ring of [lon, lat]). */
export function pointInRing(t: Point, r: Ring) {
  let c = false
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const a = r[i]
    const d = r[j]
    if (a[1] > t[1] !== d[1] > t[1] && t[0] < ((d[0] - a[0]) * (t[1] - a[1])) / (d[1] - a[1]) + a[0])
      c = !c
  }
  return c
}

/** Finds the world feature for a country by name, then by its capital's position. */
export function findFeature(F: Feature[], mapName: string, lon: number | null, lat: number | null) {
  let found = F.findIndex((f) => f.n === mapName)
  if (found < 0 && lon !== null && lat !== null) {
    found = F.findIndex((f) => f.p.some((pl) => pointInRing([lon, lat], pl[0])))
  }
  return found
}

export type GlobeOptions = {
  items: GlobeItem[]
  world: World
  auto: boolean
  lon: number
  zoomClass: string
  onPick?: (index: number) => void
}

export type GlobeAPI = {
  focus: (index: number) => void
  zoom: (factor: number) => void
  toggleAuto: () => boolean
  isAuto: () => boolean
  destroy: () => void
}

export function createGlobe(cv: HTMLCanvasElement, o: GlobeOptions): GlobeAPI {
  const x = cv.getContext('2d') as CanvasRenderingContext2D
  const C = o.items
  const F = o.world.F
  const d3 = o.world.d3
  let W = 0
  let H = 0
  let R0 = 0
  let R = 0
  let cx = 0
  let cy = 0
  let t = 0
  let vis = true
  let raf = 0
  let alive = true
  const rm = window.matchMedia('(prefers-reduced-motion:reduce)').matches
  const hl: Record<number, number> = {}
  const g = {
    lon: o.lon,
    lat: 18,
    tl: 0,
    tt: 0,
    fx: false,
    sel: -1,
    hv: -1,
    dr: false,
    vx: 0,
    vy: 0,
    z: 1,
    zt: 1,
    auto: o.auto && !rm,
    mx: 0,
    my: 0,
    ins: false,
    ps: {} as Record<number, { x: number; y: number }>,
    mv: 0,
    pd: 0,
    cu: '',
    zm: false,
    er: false,
  }
  C.forEach((c, i) => {
    if (c.f >= 0) hl[c.f] = i
  })

  const cl = (v: number) => Math.max(1, Math.min(2.6, v))
  const la = (v: number) => Math.max(-65, Math.min(65, v))

  function sz() {
    const dp = Math.min(window.devicePixelRatio || 1, 2)
    W = cv.clientWidth
    H = cv.clientHeight
    if (!W) return
    cv.width = W * dp
    cv.height = H * dp
    x.setTransform(dp, 0, 0, dp, 0, 0)
    R0 = Math.min(W, H) / 2 / 1.2
    cx = W / 2
    cy = H / 2
    R = R0 * g.z
  }

  function p(lo: number, f1: number): [number, number, boolean] {
    const l = (lo - g.lon) * D
    const f = f1 * D
    const f0 = g.lat * D
    const c = Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l)
    let X = Math.cos(f) * Math.sin(l)
    let Y = Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l)
    if (c < 0) {
      const m = Math.hypot(X, Y) || 1
      X /= m
      Y /= m
    }
    return [cx + X * R, cy - Y * R, c > 0]
  }

  function inv(px: number, py: number): Point | null {
    const X = (px - cx) / R
    const Y = -(py - cy) / R
    const r = Math.hypot(X, Y)
    if (r > 1) return null
    const c = Math.asin(r)
    const f0 = g.lat * D
    const s = Math.sin(c)
    const k = Math.cos(c)
    const f = Math.asin(r ? k * Math.sin(f0) + (Y * s * Math.cos(f0)) / r : Math.sin(f0))
    const l =
      g.lon * D +
      Math.atan2(X * s, r ? r * Math.cos(f0) * k - Y * Math.sin(f0) * s : k * Math.cos(f0))
    return [((l / D + 540) % 360) - 180, f / D]
  }

  function hit(lo: number, f: number) {
    const q: Point = [lo, f]
    for (let i = 0; i < F.length; i++)
      for (let j = 0; j < F[i].p.length; j++) {
        const r = F[i].p[j][0]
        if (r && pointInRing(q, r)) return i
      }
    return -1
  }

  const pj = d3 ? d3.geoOrthographic().clipAngle(90).precision(0.5) : null
  const pa = pj ? d3.geoPath(pj, x) : null
  const GR = pj ? d3.geoGraticule().step([30, 30])() : null

  function grat() {
    if (!pa) return
    x.strokeStyle = 'rgba(255,255,255,.13)'
    x.lineWidth = 0.6
    x.beginPath()
    pa(GR)
    x.stroke()
  }

  function tag(px: number, py: number, name: string, im: HTMLImageElement | null) {
    if (W < 170) return
    x.font = '600 13px Inter Tight,sans-serif'
    const fw = im ? 30 : 0
    const w = x.measureText(name).width + 16 + fw
    const lx = Math.max(4, Math.min(px, W - w - 4))
    const ly = Math.max(4, py)
    x.fillStyle = '#14163a'
    x.beginPath()
    x.rect(lx, ly, w, 26)
    x.fill()
    let tx = lx + 8
    if (im && im.complete && im.naturalWidth) {
      x.drawImage(im, lx + 8, ly + 6, 21, 14)
      tx += 30
    }
    x.fillStyle = '#fff'
    x.fillText(name, tx, ly + 17.5)
  }

  function draw() {
    if (!W) return
    R = R0 * g.z
    if (pj) pj.scale(R).translate([cx, cy]).rotate([-g.lon, -g.lat])
    x.clearRect(0, 0, W, H)
    t += 0.03
    if (g.ins && !g.dr) {
      try {
        const q = inv(g.mx, g.my)
        g.hv = q ? hit(q[0], q[1]) : -1
      } catch {
        g.hv = -1
      }
    }
    const cu = g.hv >= 0 && hl[g.hv] !== undefined ? 'pointer' : ''
    if (cu !== g.cu) {
      cv.style.cursor = cu
      g.cu = cu
    }
    const GO = Math.min(R * 1.16, Math.min(W, H) / 2)
    let gr = x.createRadialGradient(cx, cy, Math.min(R * 0.97, GO - 1), cx, cy, GO)
    gr.addColorStop(0, 'rgba(100,170,255,.5)')
    gr.addColorStop(0.6, 'rgba(100,170,255,.14)')
    gr.addColorStop(1, 'rgba(100,170,255,0)')
    x.fillStyle = gr
    x.beginPath()
    x.arc(cx, cy, GO, 0, 7)
    x.fill()
    gr = x.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R)
    gr.addColorStop(0, '#4d9bff')
    gr.addColorStop(0.6, '#1659c9')
    gr.addColorStop(1, '#0a2a78')
    x.fillStyle = gr
    x.beginPath()
    x.arc(cx, cy, R, 0, 7)
    x.fill()
    x.save()
    x.beginPath()
    x.arc(cx, cy, R, 0, 7)
    x.clip()
    grat()
    F.forEach((f, i) => {
      const on = hl[i] !== undefined
      const se = on && hl[i] === g.sel
      const hv = i === g.hv
      x.beginPath()
      if (pa) {
        try {
          pa(f.g)
        } catch {
          /* ignore */
        }
      }
      x.fillStyle = se ? '#ffd23f' : on ? (hv ? '#ff4b52' : '#ee1c25') : hv ? '#7fd08f' : '#59a469'
      x.fill('evenodd')
      x.strokeStyle = 'rgba(255,255,255,' + (hv ? 0.9 : 0.4) + ')'
      x.lineWidth = hv ? 1.2 : 0.5
      x.stroke()
    })
    gr = x.createRadialGradient(cx - R * 0.32, cy - R * 0.36, R * 0.15, cx, cy, R * 1.04)
    gr.addColorStop(0, 'rgba(255,255,255,.2)')
    gr.addColorStop(0.55, 'rgba(0,0,0,0)')
    gr.addColorStop(1, 'rgba(0,12,50,.6)')
    x.fillStyle = gr
    x.fillRect(0, 0, W, H)
    let lab: [number, number, GlobeItem] | null = null
    C.forEach((c, i) => {
      const u = p(c.lon, c.lat)
      if (!u[2]) return
      const s = i === g.sel
      x.fillStyle = '#fff'
      x.beginPath()
      x.arc(u[0], u[1], s ? 5 : 3.2, 0, 7)
      x.fill()
      if (s) {
        x.strokeStyle = 'rgba(255,255,255,' + (0.8 - (t % 1) * 0.8) + ')'
        x.lineWidth = 2
        x.beginPath()
        x.arc(u[0], u[1], 8 + (t % 1) * 18, 0, 7)
        x.stroke()
        lab = [u[0] + 12, u[1] - 36, c]
      }
    })
    x.restore()
    x.strokeStyle = 'rgba(255,255,255,.25)'
    x.lineWidth = 1
    x.beginPath()
    x.arc(cx, cy, R, 0, 7)
    x.stroke()
    if (lab) {
      const [lx, ly, li] = lab as [number, number, GlobeItem]
      try {
        tag(lx, ly, li.name, li.im)
      } catch {
        /* ignore */
      }
    }
    if (g.hv >= 0 && g.ins && !g.dr) {
      try {
        const ci = hl[g.hv]
        tag(
          g.mx + 14,
          g.my - 34,
          ci !== undefined ? C[ci].name : F[g.hv].n,
          ci !== undefined ? C[ci].im : null,
        )
      } catch {
        /* ignore */
      }
    }
  }

  function tick() {
    if (!alive) return
    if (vis) {
      g.z += (g.zt - g.z) * 0.15
      const zm = g.z > 1.03
      if (zm !== g.zm) {
        g.zm = zm
        cv.classList.toggle(o.zoomClass, zm)
      }
      if (g.fx) {
        g.lon += (((g.tl - g.lon + 540) % 360) - 180) * 0.07
        g.lat += (g.tt - g.lat) * 0.07
      } else if (!g.dr) {
        if (Math.abs(g.vx) + Math.abs(g.vy) > 0.02) {
          g.lon += g.vx
          g.lat = la(g.lat + g.vy)
          g.vx *= 0.94
          g.vy *= 0.94
        } else if (g.auto) g.lon += 0.2
      }
      try {
        draw()
      } catch (e) {
        if (!g.er) {
          g.er = true
          console.error(e)
        }
      }
    }
    raf = requestAnimationFrame(tick)
  }

  function pd() {
    const k = Object.keys(g.ps)
    if (k.length < 2) return 0
    const a = g.ps[+k[0]]
    const b = g.ps[+k[1]]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }

  function pos(e: PointerEvent) {
    const r = cv.getBoundingClientRect()
    g.mx = e.clientX - r.left
    g.my = e.clientY - r.top
  }

  const onEnter = () => {
    g.ins = true
  }
  const onLeave = () => {
    if (!g.dr) {
      g.ins = false
      g.hv = -1
    }
  }
  const onDown = (e: PointerEvent) => {
    pos(e)
    g.ins = true
    g.ps[e.pointerId] = { x: e.clientX, y: e.clientY }
    g.dr = true
    g.fx = false
    g.vx = g.vy = 0
    g.mv = 0
    g.pd = pd()
    const q = inv(g.mx, g.my)
    g.hv = q ? hit(q[0], q[1]) : -1
    cv.setPointerCapture(e.pointerId)
  }
  const onMove = (e: PointerEvent) => {
    pos(e)
    const q = g.ps[e.pointerId]
    if (!q) return
    const dx = e.clientX - q.x
    const dy = e.clientY - q.y
    q.x = e.clientX
    q.y = e.clientY
    g.mv += Math.abs(dx) + Math.abs(dy)
    if (Object.keys(g.ps).length > 1) {
      const d = pd()
      if (g.pd) g.zt = cl((g.zt * d) / g.pd)
      g.pd = d
      g.z = g.zt
    } else {
      const s = 0.35 / g.z
      g.lon -= dx * s
      g.lat = la(g.lat + dy * s * 0.9)
      g.vx = -dx * s
      g.vy = dy * s * 0.9
    }
  }
  const onUp = (e: PointerEvent) => {
    delete g.ps[e.pointerId]
    if (Object.keys(g.ps).length) return
    g.dr = false
    if (g.mv < 6 && g.hv >= 0 && hl[g.hv] !== undefined && o.onPick) o.onPick(hl[g.hv])
  }
  const onCancel = (e: PointerEvent) => {
    delete g.ps[e.pointerId]
    g.dr = false
  }
  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault()
      g.zt = cl(g.zt * (e.deltaY < 0 ? 1.1 : 0.9))
    }
  }
  const onKey = (e: KeyboardEvent) => {
    const m = (
      {
        ArrowLeft: [-12, 0],
        ArrowRight: [12, 0],
        ArrowUp: [0, 8],
        ArrowDown: [0, -8],
      } as Record<string, [number, number]>
    )[e.key]
    if (m) {
      e.preventDefault()
      g.fx = false
      g.lon += m[0]
      g.lat = la(g.lat + m[1])
    } else if (e.key === '+' || e.key === '=') g.zt = cl(g.zt * 1.2)
    else if (e.key === '-') g.zt = cl(g.zt / 1.2)
  }

  cv.addEventListener('pointerenter', onEnter)
  cv.addEventListener('pointerleave', onLeave)
  cv.addEventListener('pointerdown', onDown)
  cv.addEventListener('pointermove', onMove)
  cv.addEventListener('pointerup', onUp)
  cv.addEventListener('pointercancel', onCancel)
  cv.addEventListener('wheel', onWheel, { passive: false })
  cv.addEventListener('keydown', onKey)
  cv.tabIndex = 0

  const ro = new ResizeObserver(sz)
  ro.observe(cv)
  const io = new IntersectionObserver((e) => {
    vis = e[0].isIntersecting
  })
  io.observe(cv)
  sz()
  tick()

  return {
    focus(i) {
      const c = C[i]
      if (!c) return
      g.sel = i
      g.tl = c.lon
      g.tt = Math.max(-40, Math.min(55, c.lat * 0.7))
      g.fx = true
    },
    zoom(factor) {
      g.zt = cl(g.zt * factor)
    },
    toggleAuto() {
      g.auto = !g.auto
      g.fx = false
      return g.auto
    },
    isAuto: () => g.auto,
    destroy() {
      alive = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      cv.removeEventListener('pointerenter', onEnter)
      cv.removeEventListener('pointerleave', onLeave)
      cv.removeEventListener('pointerdown', onDown)
      cv.removeEventListener('pointermove', onMove)
      cv.removeEventListener('pointerup', onUp)
      cv.removeEventListener('pointercancel', onCancel)
      cv.removeEventListener('wheel', onWheel)
      cv.removeEventListener('keydown', onKey)
    },
  }
}

export type CountryMapData = {
  bounds: [number, number, number, number]
  lon: number
  lat: number
  capital: string
  f: number
}

/** Draws the small country map shown on a destination card. */
export function drawCountryMap(cv: HTMLCanvasElement, c: CountryMapData, F: Feature[]) {
  const b = c.bounds
  const d = Math.min(window.devicePixelRatio || 1, 2)
  const W = cv.clientWidth
  const H = cv.clientHeight
  if (!W || !F.length) return
  cv.width = W * d
  cv.height = H * d
  const x = cv.getContext('2d') as CanvasRenderingContext2D
  x.setTransform(d, 0, 0, d, 0, 0)
  const k = Math.cos(((b[1] + b[3]) / 2) * D)
  const s = Math.min((W * 0.8) / ((b[2] - b[0]) * k), (H * 0.76) / (b[3] - b[1]))
  const ox = W / 2 - ((b[0] + b[2]) / 2) * k * s
  const oy = H / 2 + ((b[1] + b[3]) / 2) * s
  const P = (q: Point): Point => [ox + q[0] * k * s, oy - q[1] * s]
  F.forEach((f, j) => {
    const me = j === c.f
    x.beginPath()
    f.p.forEach((pl) => {
      pl.forEach((r) => {
        r.forEach((q, n) => {
          const a = P(q)
          if (n) x.lineTo(a[0], a[1])
          else x.moveTo(a[0], a[1])
        })
        x.closePath()
      })
    })
    x.fillStyle = me ? 'rgba(255,255,255,.96)' : 'rgba(255,255,255,.14)'
    x.fill('evenodd')
    x.strokeStyle = me ? 'rgba(20,22,58,.35)' : 'rgba(255,255,255,.32)'
    x.lineWidth = me ? 1.2 : 0.6
    x.stroke()
  })
  const a = P([c.lon, c.lat])
  x.fillStyle = '#ee1c25'
  x.strokeStyle = '#fff'
  x.lineWidth = 2.5
  x.beginPath()
  x.arc(a[0], a[1], 5, 0, 7)
  x.fill()
  x.stroke()
  x.font = '600 13px Inter Tight,sans-serif'
  const w = x.measureText(c.capital).width + 18
  const lx = Math.min(a[0] + 10, W - w - 8)
  const ly = Math.max(a[1] - 34, 8)
  x.fillStyle = '#14163a'
  x.beginPath()
  x.rect(lx, ly, w, 24)
  x.fill()
  x.fillStyle = '#fff'
  x.fillText(c.capital, lx + 9, ly + 16.5)
}
