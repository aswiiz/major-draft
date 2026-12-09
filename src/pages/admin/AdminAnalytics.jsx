import { Building2, Download, Gauge, Printer, ShieldCheck, Users } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import StatCard from '../../components/shared/StatCard'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import DataTable from '../../components/shared/DataTable'
import { ErrorState, Skeleton } from '../../components/ui/Feedback'
import { CasesByMonthChart, DetectionPerformanceChart, CameraUptimeChart } from '../../components/charts/PortalCharts'
import { useAsyncData } from '../../hooks'
import { listAnalytics } from '../../services/adminService'
import { listOfficers, listStations } from '../../services/caseService'
import { useToast } from '../../lib/toast'
import { downloadFile, pct, toCsv } from '../../lib/utils'

export default function AdminAnalytics() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsyncData(() => listAnalytics(), [])
  const { data: stations } = useAsyncData(() => listStations(), [])
  const { data: officers } = useAsyncData(() => listOfficers(), [])

  const cases = data?.casesByMonth || []
  const detection = data?.detectionPerformance || []
  const cameras = data?.cameraPerformance || []

  const totalCandidates = detection.reduce((total, row) => total + row.candidates, 0)
  const totalVerified = detection.reduce((total, row) => total + row.verified, 0)

  const exportReport = () => {
    downloadFile(
      'sentinel-trace-platform-report.csv',
      toCsv(
        cases.map((row, index) => ({
          month: row.month,
          reports: row.reports,
          resolved: row.resolved,
          candidates: detection[index]?.candidates ?? '',
          verified: detection[index]?.verified ?? '',
          falseMatches: detection[index]?.falseMatches ?? '',
        })),
        [
          { key: 'month', label: 'Month' },
          { key: 'reports', label: 'Reports' },
          { key: 'resolved', label: 'Resolved' },
          { key: 'candidates', label: 'Candidates' },
          { key: 'verified', label: 'Verified' },
          { key: 'falseMatches', label: 'False matches' },
        ],
      ),
      'text/csv;charset=utf-8',
    )
    toast.success('Report exported', 'Platform analytics downloaded as CSV.')
  }

  if (error) {
    return (
      <>
        <PageHeader title="Analytics" />
        <div className="card"><ErrorState message={error.message} onRetry={reload} /></div>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Platform analytics"
        description="Usage, outcomes and model quality across every station and portal."
        actions={
          <>
            <Button variant="default" icon={Download} onClick={exportReport}>Export CSV</Button>
            <Button variant="primary" icon={Printer} onClick={() => window.print()}>Export PDF</Button>
          </>
        }
      />

      <div className="grid-4 mb-5">
        <StatCard label="Reports (12 mo)" value={cases.reduce((total, row) => total + row.reports, 0)} icon={Gauge} tone="info" foot="All portals" />
        <StatCard label="Resolved (12 mo)" value={cases.reduce((total, row) => total + row.resolved, 0)} icon={ShieldCheck} tone="success" foot="Closure rate" />
        <StatCard label="Candidates scored" value={totalCandidates.toLocaleString()} icon={Gauge} tone="warning" foot="AI-generated leads" />
        <StatCard label="Verified matches" value={totalVerified} icon={ShieldCheck} tone="success" foot={pct(totalCandidates ? (totalVerified / totalCandidates) * 100 : 0)} />
      </div>

      <div className="grid-2 mb-5">
        <Card title="Reports & resolutions" subtitle="Rolling 12 months across all stations">
          {loading ? <Skeleton height={250} radius={10} /> : <CasesByMonthChart data={cases} />}
        </Card>
        <Card title="Detection performance" subtitle="Candidates, verified matches and false matches">
          {loading ? <Skeleton height={250} radius={10} /> : <DetectionPerformanceChart data={detection} />}
        </Card>
      </div>

      <div className="grid-2 mb-5">
        <Card title="Camera uptime" subtitle="Lowest performing cameras first">
          {loading ? <Skeleton height={240} radius={10} /> : <CameraUptimeChart data={cameras} />}
        </Card>
        <Card title="Station workload" subtitle="Open cases and officer counts">
          <DataTable
            dense
            columns={[
              { key: 'name', label: 'Station', render: (row) => <span className="strong small" style={{ color: 'var(--text)' }}>{row.name}</span> },
              { key: 'officers', label: 'Officers', align: 'center', render: (row) => <span className="mono small">{row.officers}</span> },
              { key: 'openCases', label: 'Open cases', align: 'center', render: (row) => <span className="mono small">{row.openCases}</span> },
              { key: 'status', label: 'Status', render: (row) => <span className={`badge ${row.status === 'operational' ? 'badge-success' : 'badge-warning'}`}>{row.status}</span> },
            ]}
            rows={(stations || []).slice().sort((a, b) => b.openCases - a.openCases)}
            loading={!stations}
            caption="Station workload"
          />
        </Card>
      </div>

      <div className="grid-3">
        <div className="card card-pad">
          <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}><Users size={15} aria-hidden="true" /> User growth</h3>
          <p className="statcard-value" style={{ fontSize: 'var(--fs-2xl)', marginTop: 8 }}>+38%</p>
          <p className="xs muted">Family accounts vs previous quarter</p>
          <div className="progress progress-sm mt-2"><span style={{ width: '68%' }} /></div>
        </div>
        <div className="card card-pad">
          <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}><ShieldCheck size={15} aria-hidden="true" /> Officer coverage</h3>
          <p className="statcard-value" style={{ fontSize: 'var(--fs-2xl)', marginTop: 8 }}>{(officers || []).length}</p>
          <p className="xs muted">Officers across {(stations || []).length} stations</p>
          <div className="progress progress-sm mt-2"><span style={{ width: '82%', background: 'var(--green-600)' }} /></div>
        </div>
        <div className="card card-pad">
          <h3 className="row gap-2" style={{ fontSize: 'var(--fs-sm)' }}><Building2 size={15} aria-hidden="true" /> Average closure</h3>
          <p className="statcard-value" style={{ fontSize: 'var(--fs-2xl)', marginTop: 8 }}>2.4 d</p>
          <p className="xs muted">Report to resolution (demo)</p>
          <div className="progress progress-sm mt-2"><span style={{ width: '58%', background: 'var(--amber-600)' }} /></div>
        </div>
      </div>

      <p className="xs muted mt-4">
        Demo analytics only. Export PDF uses the browser print dialogue with a clean print stylesheet.
      </p>
    </>
  )
}
