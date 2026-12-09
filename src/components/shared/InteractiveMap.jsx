import { useCallback, useMemo, useRef, useState } from 'react'
import { Crosshair, Minus, Plus } from 'lucide-react'
import { cx } from '../../lib/utils'

/**
 * InteractiveMap
 *
 * A dependency-free vector map of the demo city so the platform remains fully
 * usable offline (no tile provider, no API key, no external requests). It
 * projects real lat/lng pairs, supports zoom, drag-pan, marker selection,
 * hover tooltips and click-to-place for the location picker.
 *
 * Swapping this for Leaflet/MapLibre later only requires replacing this
 * component — every page passes standard { lat, lng } coordinates.
 */
const BOUNDS = { minLat: 12.905, maxLat: 13.035, minLng: 77.55, maxLng: 77.675 }
const W = 800
const H = 540

export const projectPoint = ({ lat, lng }) => ({
  x: ((lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * W,
  y: ((BOUNDS.maxLat - lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * H,
})

export const unprojectPoint = (x, y) => ({
  lat: BOUNDS.maxLat - (y / H) * (BOUNDS.maxLat - BOUNDS.minLat),
  lng: BOUNDS.minLng + (x / W) * (BOUNDS.maxLng - BOUNDS.minLng),
})

export const KIND_STYLES = {
  camera: { color: '#2563eb', label: 'Camera', shape: 'square' },
  'last-seen': { color: '#f59e0b', label: 'Last seen', shape: 'drop' },
  detection: { color: '#ea580c', label: 'Possible detection', shape: 'diamond' },
  verified: { color: '#16a34a', label: 'Verified detection', shape: 'check' },
  station: { color: '#14243d', label: 'Police station', shape: 'station' },
  pin: { color: '#dc2626', label: 'Selected location', shape: 'drop' },
  rescue: { color: '#7c3aed', label: 'Rescue team', shape: 'square' },
}

const PALETTE = {
  light: {
    base: '#e9eff6',
    block: '#dde6f0',
    blockEdge: '#d0dbe8',
    park: '#d5e6d3',
    parkEdge: '#c3d9c1',
    water: '#c7dced',
    waterEdge: '#b3cde2',
    road: '#ffffff',
    roadEdge: '#d8e2ee',
    minor: '#f3f7fb',
    label: '#7c8ea6',
    grid: 'rgba(20,36,61,0.04)',
  },
  dark: {
    base: '#0b1626',
    block: '#101f33',
    blockEdge: '#16283e',
    park: '#11291f',
    parkEdge: '#17392b',
    water: '#0c1f33',
    waterEdge: '#12304c',
    road: '#1b2e46',
    roadEdge: '#0e1c2e',
    minor: '#142537',
    label: '#4f6b8a',
    grid: 'rgba(148,180,215,0.05)',
  },
}

const BLOCKS = [
  [36, 40, 96, 62], [148, 40, 96, 62], [258, 40, 118, 62], [392, 40, 86, 62], [492, 40, 104, 62],
  [610, 40, 70, 62], [700, 40, 66, 62], [36, 118, 96, 70], [148, 118, 96, 70], [258, 118, 118, 70],
  [392, 118, 86, 70], [492, 118, 104, 70], [610, 118, 70, 70], [700, 118, 66, 70],
  [36, 400, 96, 52], [148, 400, 96, 52], [258, 400, 118, 52], [392, 400, 86, 52],
  [492, 400, 104, 52], [610, 400, 70, 52], [700, 400, 66, 52],
]

export default function InteractiveMap({
  markers = [],
  height = 380,
  theme = 'light',
  onMarkerClick,
  selectedId,
  onMapClick,
  clickable = false,
  showLegend = true,
  legendItems,
  ariaLabel = 'City map of camera locations and investigation markers',
  className,
}) {
  const palette = PALETTE[theme] || PALETTE.light
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [hovered, setHovered] = useState(null)
  const dragState = useRef(null)
  const moved = useRef(false)
  const svgRef = useRef(null)

  const clampPan = useCallback(
    (next, z = zoom) => ({
      x: Math.min(0, Math.max(W - W * z, next.x)),
      y: Math.min(0, Math.max(H - H * z, next.y)),
    }),
    [zoom],
  )

  const applyZoom = (nextZoom) => {
    const z = Math.min(2.4, Math.max(1, Number(nextZoom.toFixed(2))))
    const cx = W / 2
    const cy = H / 2
    const worldX = (cx - pan.x) / zoom
    const worldY = (cy - pan.y) / zoom
    setZoom(z)
    setPan(clampPan({ x: cx - worldX * z, y: cy - worldY * z }, z))
  }

  const toSvg = (event) => {
    const rect = svgRef.current.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * W,
      y: ((event.clientY - rect.top) / rect.height) * H,
    }
  }

  const onPointerDown = (event) => {
    if (event.target.closest?.('.map-marker')) return
    moved.current = false
    dragState.current = { clientX: event.clientX, clientY: event.clientY, pan }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const onPointerMove = (event) => {
    if (!dragState.current) return
    const rect = svgRef.current.getBoundingClientRect()
    const dx = ((event.clientX - dragState.current.clientX) / rect.width) * W
    const dy = ((event.clientY - dragState.current.clientY) / rect.height) * H
    if (Math.abs(dx) + Math.abs(dy) > 3) moved.current = true
    setPan(clampPan({ x: dragState.current.pan.x + dx, y: dragState.current.pan.y + dy }))
  }

  const endDrag = () => {
    dragState.current = null
  }

  const handleClick = (event) => {
    if (!clickable || !onMapClick || moved.current) return
    const { x, y } = toSvg(event)
    const world = { x: (x - pan.x) / zoom, y: (y - pan.y) / zoom }
    onMapClick(unprojectPoint(world.x, world.y))
  }

  const legend = useMemo(() => {
    if (legendItems) return legendItems
    const found = new Set(markers.map((marker) => marker.kind))
    return [...found].map((kind) => ({
      kind,
      label: KIND_STYLES[kind]?.label || kind,
      color: KIND_STYLES[kind]?.color || '#64748b',
    }))
  }, [markers, legendItems])

  const projected = markers.map((marker) => ({ ...marker, ...projectPoint(marker) }))

  return (
    <div className={cx('map-panel', theme === 'dark' && 'map-dark', className)} style={{ height }}>
      <svg
        ref={svgRef}
        className="map-canvas"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={ariaLabel}
        style={{ cursor: clickable ? 'crosshair' : dragState.current ? 'grabbing' : 'grab' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClick={handleClick}
      >
        <defs>
          <linearGradient id="map-water" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={palette.water} />
            <stop offset="100%" stopColor={palette.waterEdge} />
          </linearGradient>
        </defs>

        <rect width={W} height={H} fill={palette.base} />
        <g transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}>
          {/* subtle graticule */}
          <g stroke={palette.grid} strokeWidth="1">
            {Array.from({ length: 17 }).map((_, i) => (
              <path key={`v${i}`} d={`M${i * 50} 0V${H}`} />
            ))}
            {Array.from({ length: 11 }).map((_, i) => (
              <path key={`h${i}`} d={`M0 ${i * 54}H${W}`} />
            ))}
          </g>

          {/* harbour water */}
          <path d={`M0 470 C 120 452 200 500 ${W} 486 L${W} ${H} L0 ${H} Z`} fill="url(#map-water)" />
          <path d={`M0 470 C 120 452 200 500 ${W} 486`} stroke={palette.waterEdge} strokeWidth="2" fill="none" />
          {/* river */}
          <path d={`M0 356 C 150 348 250 392 400 372 C 540 354 640 400 ${W} 380`} stroke={palette.waterEdge} strokeWidth="16" fill="none" opacity="0.85" />
          <path d={`M0 356 C 150 348 250 392 400 372 C 540 354 640 400 ${W} 380`} stroke={palette.water} strokeWidth="12" fill="none" />

          {/* parks */}
          <rect x="258" y="196" width="118" height="96" rx="8" fill={palette.park} stroke={palette.parkEdge} />
          <rect x="600" y="404" width="110" height="52" rx="8" fill={palette.park} stroke={palette.parkEdge} />
          <g fill={palette.parkEdge}>
            <circle cx="286" cy="222" r="7" />
            <circle cx="316" cy="248" r="9" />
            <circle cx="348" cy="218" r="6" />
            <circle cx="622" cy="430" r="6" />
            <circle cx="660" cy="426" r="8" />
          </g>

          {/* city blocks */}
          <g>
            {BLOCKS.map(([x, y, w, h], index) => (
              <rect
                key={index}
                x={x}
                y={y}
                width={w}
                height={h}
                rx="3"
                fill={palette.block}
                stroke={palette.blockEdge}
                strokeWidth="1"
              />
            ))}
          </g>

          {/* major roads */}
          <g stroke={palette.road} strokeWidth="9" strokeLinecap="round">
            <path d="M0 210 H800" />
            <path d="M0 388 H800" />
            <path d="M140 0 V540" />
            <path d="M390 0 V470" />
            <path d="M596 0 V540" />
          </g>
          <g stroke={palette.roadEdge} strokeWidth="1" strokeDasharray="10 8">
            <path d="M0 210 H800" />
            <path d="M0 388 H800" />
            <path d="M140 0 V540" />
            <path d="M390 0 V470" />
            <path d="M596 0 V540" />
          </g>
          <g stroke={palette.minor} strokeWidth="3">
            <path d="M0 300 H800" />
            <path d="M250 0 V330" />
            <path d="M470 0 V470" />
            <path d="M700 0 V400" />
          </g>

          {/* district labels */}
          <g fill={palette.label} fontFamily="Inter, sans-serif" fontSize="9" letterSpacing="1.4" opacity="0.95">
            <text x="64" y="30">NORTH ZONE</text>
            <text x="300" y="326">CENTRAL DISTRICT</text>
            <text x="620" y="330">EASTFIELD</text>
            <text x="70" y="452">RIVERSIDE</text>
            <text x="640" y="520">HARBOUR BELT</text>
          </g>
          <g fill={palette.label} fontFamily="Inter, sans-serif" fontSize="8" opacity="0.7">
            <text x="330" y="378" transform="rotate(-2 330 378)">Central River</text>
            <text x="262" y="194">City Park</text>
          </g>

          {/* markers */}
          {projected.map((marker) => (
            <MapMarker
              key={marker.id}
              marker={marker}
              zoom={zoom}
              selected={marker.id === selectedId}
              onHover={setHovered}
              onClick={() => onMarkerClick?.(marker)}
            />
          ))}
        </g>
      </svg>

      {hovered && (
        <div
          className="map-tooltip"
          style={{
            left: `${((hovered.x * zoom + pan.x) / W) * 100}%`,
            top: `${((hovered.y * zoom + pan.y) / H) * 100}%`,
          }}
        >
          <strong>{hovered.label}</strong>
          <span>{hovered.meta}</span>
        </div>
      )}

      <div className="map-overlay map-tools">
        <button type="button" onClick={() => applyZoom(zoom + 0.35)} aria-label="Zoom in">
          <Plus />
        </button>
        <button type="button" onClick={() => applyZoom(zoom - 0.35)} aria-label="Zoom out">
          <Minus />
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom(1)
            setPan({ x: 0, y: 0 })
          }}
          aria-label="Reset map view"
        >
          <Crosshair />
        </button>
      </div>

      {showLegend && legend.length > 0 && (
        <div className="map-overlay map-legend">
          {legend.map((entry) => (
            <span className="row" key={entry.kind}>
              <span className="swatch" style={{ background: entry.color }} />
              {entry.label}
            </span>
          ))}
        </div>
      )}
      <span className="map-overlay map-scale">DEMO CITY · 1:{Math.round(12000 / zoom)}</span>
    </div>
  )
}

function MapMarker({ marker, zoom, selected, onHover, onClick }) {
  const style = KIND_STYLES[marker.kind] || KIND_STYLES.camera
  const color = marker.color || style.color
  const scale = 1 / zoom
  return (
    <g
      className="map-marker"
      transform={`translate(${marker.x} ${marker.y}) scale(${scale})`}
      role="button"
      tabIndex={0}
      aria-label={`${marker.label}${marker.meta ? `, ${marker.meta}` : ''}`}
      onMouseEnter={() => onHover(marker)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(marker)}
      onBlur={() => onHover(null)}
      onClick={(event) => {
        event.stopPropagation()
        onClick?.()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onClick?.()
        }
      }}
    >
      {(selected || marker.highlighted) && (
        <circle r="16" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="3 3" opacity="0.9" />
      )}
      {style.shape === 'square' && (
        <>
          <rect x="-6.5" y="-6.5" width="13" height="13" rx="2.5" fill={color} stroke="#fff" strokeWidth="1.6" />
          <circle r="2" fill="#fff" opacity="0.9" />
        </>
      )}
      {style.shape === 'diamond' && (
        <>
          <rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" fill={color} stroke="#fff" strokeWidth="1.6" />
          <circle r="13" fill="none" stroke={color} strokeOpacity="0.5" strokeWidth="1" strokeDasharray="2 3" />
        </>
      )}
      {style.shape === 'check' && (
        <>
          <circle r="7.5" fill={color} stroke="#fff" strokeWidth="1.6" />
          <path d="M-3.2 0.2 -0.8 2.8 3.4 -2.6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {style.shape === 'station' && (
        <>
          <circle r="9" fill={color} stroke="#fff" strokeWidth="1.8" />
          <path d="M0 -4.4 1.4 -1.2 4.8 -1 2.2 1.3 3.1 4.6 0 2.8 -3.1 4.6 -2.2 1.3 -4.8 -1 -1.4 -1.2Z" fill="#fff" />
        </>
      )}
      {style.shape === 'drop' && (
        <>
          <path d="M0 7C-6 0-8-3-8-8a8 8 0 0 1 16 0c0 5-2 8-8 15Z" fill={color} stroke="#fff" strokeWidth="1.6" />
          <circle cx="0" cy="-7" r="2.8" fill="#fff" />
        </>
      )}
    </g>
  )
}
