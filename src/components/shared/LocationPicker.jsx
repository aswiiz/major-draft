import { MapPin, Navigation, X } from 'lucide-react'
import Button from '../ui/Button'
import { Field, Input, Select } from '../ui/Form'
import InteractiveMap from './InteractiveMap'

const AREAS = [
  'Central District',
  'North Zone',
  'Riverside',
  'Eastfield',
  'Harbour Belt',
]

/**
 * Click-to-place location picker used in the report form. Emits
 * { lat, lng, area, landmark } so the backend receives explicit coordinates
 * plus human-readable context.
 */
export default function LocationPicker({ value, onChange, markers = [], error }) {
  const handleMapClick = ({ lat, lng }) => {
    onChange({ ...value, lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) })
  }

  const pinMarkers = value?.lat
    ? [
        ...markers,
        {
          id: 'selected-pin',
          lat: value.lat,
          lng: value.lng,
          kind: 'pin',
          label: value.landmark || 'Selected last-seen location',
          meta: `${value.area || 'Unknown area'} · ${value.lat.toFixed(4)}, ${value.lng.toFixed(4)}`,
        },
      ]
    : markers

  return (
    <div className="col gap-4">
      <InteractiveMap
        height={320}
        markers={pinMarkers}
        onMapClick={handleMapClick}
        clickable
        selectedId="selected-pin"
        ariaLabel="Pick the last-seen location on the map"
        showLegend={false}
        legendItems={[
          { kind: 'pin', label: 'Selected location', color: '#dc2626' },
          { kind: 'camera', label: 'City cameras', color: '#2563eb' },
        ]}
      />

      {value?.lat ? (
        <div className="callout callout-neutral" role="status">
          <MapPin aria-hidden="true" />
          <div className="grow">
            <strong className="small">Pinned location</strong>
            <p className="xs mono">
              {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
            </p>
          </div>
          <Button
            size="sm"
            variant="ghost"
            icon={X}
            onClick={() => onChange({ ...value, lat: null, lng: null })}
          >
            Clear
          </Button>
        </div>
      ) : (
        <p className="hint" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Navigation size={13} aria-hidden="true" />
          Tap anywhere on the map to pin the exact last-seen spot. The pin can be adjusted before submission.
        </p>
      )}
      {error && <span className="error-text">{error}</span>}

      <div className="form-grid">
        <Field label="Area / zone" htmlFor="lastSeenArea" required>
          <Select
            id="lastSeenArea"
            value={value?.area || ''}
            onChange={(event) => onChange({ ...value, area: event.target.value })}
          >
            <option value="">Select an area</option>
            {AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="Landmark or full address"
          htmlFor="lastSeenLandmark"
          required
          hint="Nearest visible landmark helps officers start the search."
        >
          <Input
            id="lastSeenLandmark"
            placeholder="e.g. Central City Park, east gate"
            value={value?.landmark || ''}
            onChange={(event) => onChange({ ...value, landmark: event.target.value })}
          />
        </Field>
      </div>
    </div>
  )
}
