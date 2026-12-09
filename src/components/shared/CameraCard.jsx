import { Hash, MapPin, ThermometerSun, Video } from 'lucide-react'
import { cx, formatTime, hashCode } from '../../lib/utils'

/**
 * Stylised CCTV tile artwork.
 *
 * This is a graphic — not a video feed. No camera stream is embedded in the
 * demo build, and every tile carries a DEMO tag so a simulated grid can
 * never be mistaken for live surveillance.
 */
export function CameraFeed({ variant = 'road', thermal = false, seed = '' }) {
  const hash = hashCode(seed || variant)
  const shift = hash % 40
  if (thermal) {
    return (
      <svg className="camera-feed" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="320" height="180" fill="#160a2e" />
        <defs>
          <radialGradient id={`heat-${hash}`}>
            <stop offset="0%" stopColor="#fde047" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#f97316" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g opacity="0.6">
          <rect x="0" y="118" width="320" height="62" fill="#251046" />
          <rect x="24" y="64" width="46" height="68" fill="#2d1252" />
          <rect x="238" y="48" width="58" height="84" fill="#2d1252" />
        </g>
        <ellipse cx={150 + shift} cy="106" rx="34" ry="52" fill={`url(#heat-${hash})`} />
        <ellipse cx={196 + shift / 2} cy="116" rx="22" ry="36" fill={`url(#heat-${hash})`} opacity="0.7" />
        <g stroke="#a78bfa" strokeOpacity="0.14" strokeWidth="1">
          <path d="M0 40h320M0 80h320M0 120h320M0 160h320" />
        </g>
      </svg>
    )
  }
  return (
    <svg className="camera-feed" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`sky-${hash}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#101c2c" />
          <stop offset="100%" stopColor="#1b2c41" />
        </linearGradient>
        <linearGradient id={`ground-${hash}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1d2b3d" />
          <stop offset="100%" stopColor="#111c2a" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill={`url(#sky-${hash})`} />
      {/* skyline */}
      <g fill="#16243a">
        <rect x="-4" y="64" width="52" height="58" />
        <rect x="52" y="48" width="38" height="74" />
        <rect x="96" y="72" width="46" height="50" />
        <rect x="196" y="54" width="44" height="68" />
        <rect x="244" y="66" width="58" height="56" />
        <rect x="150" y="78" width="40" height="44" />
      </g>
      <g fill="#2b4a6d" opacity="0.55">
        <rect x="58" y="56" width="6" height="8" />
        <rect x="72" y="56" width="6" height="8" />
        <rect x="58" y="72" width="6" height="8" />
        <rect x="204" y="62" width="6" height="8" />
        <rect x="218" y="62" width="6" height="8" />
        <rect x="204" y="78" width="6" height="8" />
        <rect x="254" y="74" width="6" height="8" />
        <rect x="270" y="74" width="6" height="8" />
      </g>
      <rect y="118" width="320" height="62" fill={`url(#ground-${hash})`} />
      {/* perspective floor lines */}
      <g stroke="#2b3d55" strokeWidth="1" opacity="0.75">
        <path d="M0 132h320M0 148h320M0 166h320" />
        <path d="M118 121 70 180M150 121 138 180M172 121 196 180M200 121 250 180" />
      </g>
      {/* variant props */}
      {variant === 'market' && (
        <g>
          <rect x="26" y="92" width="58" height="30" rx="2" fill="#1f3349" />
          <path d="M26 92h58l-6-12H32Z" fill="#2c4a68" />
          <g fill="#3b5b7c" opacity="0.8">
            <circle cx="42" cy="108" r="3" />
            <circle cx="56" cy="108" r="3" />
            <circle cx="70" cy="108" r="3" />
          </g>
        </g>
      )}
      {variant === 'park' && (
        <g>
          <circle cx="46" cy="96" r="22" fill="#1d3a35" />
          <rect x="43" y="112" width="5" height="20" fill="#25303c" />
          <circle cx="278" cy="102" r="17" fill="#1d3a35" />
          <rect x="276" y="114" width="4" height="14" fill="#25303c" />
        </g>
      )}
      {variant === 'metro' && (
        <g>
          <rect x="16" y="80" width="92" height="42" rx="4" fill="#22364d" />
          <rect x="24" y="88" width="74" height="20" rx="2" fill="#31506f" opacity="0.7" />
          <rect x="212" y="86" width="94" height="20" rx="3" fill="#22364d" />
          <path d="M222 86v20M244 86v20M266 86v20M288 86v20" stroke="#16243a" strokeWidth="2" />
        </g>
      )}
      {(variant === 'depot' || variant === 'bus') && (
        <g>
          <rect x="196" y="76" width="104" height="46" rx="5" fill="#2a4259" />
          <rect x="204" y="84" width="42" height="22" rx="2" fill="#41637f" opacity="0.65" />
          <rect x="252" y="84" width="40" height="22" rx="2" fill="#41637f" opacity="0.65" />
          <circle cx="216" cy="124" r="7" fill="#0e1a26" />
          <circle cx="282" cy="124" r="7" fill="#0e1a26" />
          <rect x="14" y="108" width="70" height="4" rx="2" fill="#2f4a63" />
        </g>
      )}
      {(variant === 'road' || variant === 'harbour' || variant === 'industrial' || variant === 'library' || variant === 'school') && (
        <g>
          <rect x="8" y="104" width="86" height="5" fill="#31465c" />
          <rect x="122" y="126" width="80" height="3" fill="#3b5268" />
        </g>
      )}
      {variant === 'harbour' && (
        <g>
          <rect y="104" width="320" height="18" fill="#0f2333" opacity="0.9" />
          <path d="M0 112c30 5 60-5 90 0s60 5 90 0 60-5 90 0 50 5 50 0" stroke="#1d4157" strokeWidth="2" fill="none" />
        </g>
      )}
      {/* figures */}
      <g fill="#0b1420" opacity="0.92">
        <g transform={`translate(${136 + shift * 0.4} 0)`}>
          <circle cx="0" cy="104" r="6.5" />
          <path d="M-8 111h16l3 30h-7l-4-16-4 16h-7Z" />
        </g>
        <g transform={`translate(${236 - shift * 0.3} 0)`} opacity="0.8">
          <circle cx="0" cy="106" r="6" />
          <path d="M-7 113h14l3 28h-6l-4-15-4 15h-6Z" />
        </g>
      </g>
      {/* sensor noise */}
      <g fill="#cbd5e1" opacity="0.08">
        <rect x="10" y="14" width="2" height="2" />
        <rect x="60" y="40" width="2" height="2" />
        <rect x="120" y="24" width="2" height="2" />
        <rect x="180" y="60" width="2" height="2" />
        <rect x="240" y="30" width="2" height="2" />
        <rect x="290" y="70" width="2" height="2" />
        <rect x="36" y="150" width="2" height="2" />
        <rect x="150" y="160" width="2" height="2" />
        <rect x="270" y="146" width="2" height="2" />
      </g>
      <rect width="320" height="180" fill="none" stroke="#0b1420" strokeOpacity="0.4" strokeWidth="2" />
    </svg>
  )
}

/** Camera tile for the monitoring grid. */
export default function CameraCard({ camera, onOpen, selected = false, detectionCount = 0 }) {
  if (!camera) return null
  const offline = camera.status !== 'online'
  const thermal = camera.type === 'thermal'
  return (
    <button
      type="button"
      className={cx('camera-tile', offline && 'offline')}
      onClick={() => onOpen?.(camera)}
      aria-label={`Camera ${camera.id}, ${camera.name}. Status ${camera.status}. Open details.`}
      style={selected ? { borderColor: '#3b82f6', boxShadow: '0 0 0 1px #3b82f6' } : undefined}
    >
      {!offline ? (
        <CameraFeed variant={camera.feedVariant} thermal={thermal} seed={camera.id} />
      ) : (
        <svg className="camera-feed" viewBox="0 0 320 180" preserveAspectRatio="none" aria-hidden="true">
          <rect width="320" height="180" fill="#0d1420" />
          <g stroke="#1b2431" strokeWidth="1">
            {Array.from({ length: 12 }).map((_, i) => (
              <path key={i} d={`M${i * 28} 0v180`} />
            ))}
          </g>
        </svg>
      )}

      {offline && (
        <span className="camera-offline-msg">
          <Video size={22} aria-hidden="true" />
          {camera.status === 'maintenance' ? 'Under maintenance' : 'Signal lost'}
          <span className="xs">Last frame {formatTime(camera.lastFrame)}</span>
        </span>
      )}

      {detectionCount > 0 && !offline && (
        <span className="camera-detections" aria-hidden="true">
          <span className="detection-box">
            <span>POSSIBLE · {detectionCount}</span>
          </span>
        </span>
      )}

      <span className="camera-hud">
        <span className="camera-hud-top">
          <span className="camera-label">{camera.id}</span>
          <span className={cx('camera-tag', thermal ? 'thermal' : 'demo')}>
            {thermal ? <ThermometerSun size={10} aria-hidden="true" /> : <Video size={10} aria-hidden="true" />}
            {thermal ? 'Thermal' : 'Demo'}
          </span>
        </span>
        <span className="camera-hud-bottom">
          <span>
            <span className="camera-name">{camera.name}</span>
            <span className="camera-loc" style={{ display: 'block' }}>
              <MapPin size={8} aria-hidden="true" style={{ display: 'inline', marginRight: 2 }} />
              {camera.area}
            </span>
          </span>
          <span className="camera-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            <Hash size={9} aria-hidden="true" />
            {camera.status}
          </span>
        </span>
      </span>
    </button>
  )
}
