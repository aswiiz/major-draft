import { Download, FileText, Printer, TrendingDown } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import StatCard from '../../components/shared/StatCard'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import DataTable from '../../components/shared/DataTable'
import { ErrorState, Skeleton } from '../../components/ui/Feedback'
import {
  CasesByMonthChart,
  CameraUptimeChart,
  DetectionPerformanceChart,
  DetectionTrendChart,
} from '../../components/charts/PortalCharts'
import { useAsyncData } from '../../hooks'
import { listAnalytics } from '../../services/adminService'
import { useToast } from '../../lib/toast'
import { downloadFile, pct, toCsv } from '../../lib/utils'

export default function PoliceAnalytics() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsyncData(() => listAnalytics(), [])

  const cases = data?.casesByMonth || []
  const detection = data?.detectionPerformance || []
  const cameraPerf = data?.cameraPerformance || []

  const totals = detection.reduce(
    (acc, row) => ({
      candidates: acc.candidates + row.candidates,
      verified: acc.verified + row.verified,
      falseMatches: acc.falseMatches + row.falseMatches,
    }),
    { candidates: 0, verified: 0, falseMatches: 0 },
  )
  const verificationRate = totals.candidates ? (totals.verified / totals.candidates) * 100 : 0
  const falseRate = totals.candidates ? (totals.falseMatches / totals.candidates) * 100 : 0

  const exportCsv = () => {
    downloadFile(
      'sentinel-trace-camera-performance.csv',
      toCsv(cameraPerf, [
        { key: 'camera', label: 'Camera' },
        { key: 'name', label: 'Location' },
        { key: 'uptime', label: 'Uptime %' },
        { key: 'frames', label: 'Frames' },
        { key: 'detections', label: 'Detections' },
        { key: 'avgConfidence', label: 'Average confidence' },
      ]),
      'text/csv;charset=utf-8',
    )
    toast.success('CSV exported', 'Camera performance report downloaded.')
  }

  const columns = [
    { key: 'camera', label: 'Camera', render: (row) => <span className="mono small">{row.camera}</span> },
    { key: 'name', label: 'Location', render: (row) => <span className="small">{row.name}</span> },
    {
      key: 'uptime',
      label: 'Uptime',
      render: (row) => (
        <div style={{ minWidth: 120 }}>
          <div className="between xs"><span>{pct(row.uptime)}</span></div>
          <div className="progress progress-sm mt-1">
            <span style={{ width: `${row.uptime}%`, background: row.uptime < 90 ? 'var(--amber-600)' : 'var(--green-600)' }} />
          </div>
        </div>
      ),
    },
    { key: 'frames', label: 'Frames', align: 'right', render: (row) => <span className="mono xs">{row.frames.toLocaleString()}</span> },
    { key: 'detections', label: 'Detections', align: 'right' },
    { key: 'avgConfidence', label: 'Avg. confidence', align: 'right', render: (row) => <span className="mono xs">{pct(row.avgConfidence)}</span> },
  ]

  if (error) {
    return (
      <>
        <PageHeader title="Reports & analytics" />
        <div className="card"><ErrorState message={error.message} onRetry={reload} /></div>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Reports & analytics"
        description="Case throughput, detection quality and camera reliability. Export for briefings or print for case review."
        actions={
          <>
            <Button variant="default" icon={Download} onClick={exportCsv}>Export CSV</Button>
            <Button variant="primary" icon={Printer} onClick={() => window.print()}>Export PDF</Button>
          </>
        }
      />

      <div className="grid-4 mb-5">
        <StatCard label="Reports (12 mo)" value={cases.reduce((total, row) => total + row.reports, 0)} icon={FileText} tone="info" foot="All stations" />
        <StatCard label="Resolved (12 mo)" value={cases.reduce((total, row) => total + row.resolved, 0)} icon={FileText} tone="success" foot="Case closures" />
        <StatCard
          label="Verification rate"
          value={pct(verificationRate)}
          icon={FileText}
          tone="success"
          foot="Candidates confirmed by officers"
        />
        <StatCard
          label="False-match rate"
          value={pct(falseRate)}
          icon={TrendingDown}
          tone="warning"
          foot="Rejected or insufficient evidence"
        />
      </div>

      <div className="grid-2 mb-5">
        <Card title="Cases by month" subtitle="Reports submitted versus resolved">
          {loading ? <Skeleton height={250} radius={10} /> : <CasesByMonthChart data={cases} />}
        </Card>
        <Card title="Detection performance" subtitle="Candidates, verified matches and false matches">
          {loading ? <Skeleton height={250} radius={10} /> : <DetectionPerformanceChart data={detection} />}
        </Card>
      </div>

      <div className="grid-2 mb-5">
        <Card title="Camera uptime" subtitle="Rolling 30 days · below 90% flagged">
          {loading ? <Skeleton height={240} radius={10} /> : <CameraUptimeChart data={cameraPerf} />}
        </Card>
        <Card title="Review queue trend" subtitle="Pending candidates versus verified outcomes">
          {loading ? <Skeleton height={240} radius={10} /> : <DetectionTrendChart data={detection} />}
          <div className="callout callout-neutral mt-3">
            <TrendingDown aria-hidden="true" size={15} />
            <p className="xs">
              The verification rate is the share of candidates an officer confirmed. A rising false-match
              rate usually means the threshold is too permissive or a camera needs refocusing.
            </p>
          </div>
        </Card>
      </div>

      <Card
        title="Camera performance"
        subtitle="Uptime, frames processed and detection volume"
        actions={<Button size="sm" variant="default" icon={Download} onClick={exportCsv}>CSV</Button>}
        noBodyPadding
      >
        <DataTable columns={columns} rows={cameraPerf} loading={loading} caption="Camera performance" />
      </Card>

      <p className="xs muted mt-4">
        Export PDF opens the browser print dialogue with a clean print stylesheet — choose “Save as PDF”.
        All figures in this build are synthetic sample data.
      </p>
    </>
  )
}
