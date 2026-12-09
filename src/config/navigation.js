import {
  Activity,
  Bell,
  Building2,
  Camera,
  Cctv,
  ClipboardCheck,
  Cpu,
  FilePlus2,
  FileSearch,
  FileText,
  FolderSearch,
  Gauge,
  History,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  Map,
  MapPin,
  Radar,
  ScrollText,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Sparkles,
  UserCog,
  UserRound,
  Users,
} from 'lucide-react'

/**
 * Navigation model for the three portals.
 * A single structure drives the sidebar, the mobile bottom bar and the
 * top-bar page title, so navigation can never drift between them.
 */

export const PORTALS = {
  family: {
    label: 'Family Portal',
    shortLabel: 'Family',
    brandNote: 'Family & reporter access',
    tagline: 'Report, track and receive verified updates',
    description: 'Report a missing person and follow verified investigation updates.',
    search: { to: '/family/reports', placeholder: 'Search my reports…' },
    profile: '/family/profile',
    login: '/login/family',
    accent: 'Family',
    mobile: ['/family/dashboard', '/family/reports', '/family/alerts'],
  },
  police: {
    label: 'Police Portal',
    shortLabel: 'Police',
    brandNote: 'Command centre access',
    tagline: 'AI-assisted investigation command centre',
    description: 'Investigate cases, verify AI candidates and coordinate rescues.',
    search: { to: '/police/cases', placeholder: 'Search cases, people, IDs…' },
    profile: '/police/profile',
    login: '/login/police',
    accent: 'Police',
    mobile: ['/police/dashboard', '/police/cases', '/police/detections', '/police/verify'],
  },
  admin: {
    label: 'Administrator',
    shortLabel: 'Admin',
    brandNote: 'System administration',
    tagline: 'Platform, AI and infrastructure control',
    description: 'Manage users, cameras, AI models and platform-wide settings.',
    search: { to: '/admin/users', placeholder: 'Search users, cameras, logs…' },
    profile: '/admin/settings',
    login: '/login/admin',
    accent: 'Admin',
    mobile: ['/admin/dashboard', '/admin/users', '/admin/cameras', '/admin/monitoring'],
  },
}

export const NAVIGATION = {
  family: [
    {
      group: 'Overview',
      items: [
        { label: 'Dashboard', to: '/family/dashboard', icon: LayoutDashboard, hint: 'Reports, alerts and quick actions' },
        { label: 'Detection alerts', to: '/family/alerts', icon: Radar, hint: 'Possible matches under police review' },
        { label: 'Notifications', to: '/family/notifications', icon: Bell, hint: 'Case updates and messages' },
      ],
    },
    {
      group: 'My reports',
      items: [
        { label: 'My reports', to: '/family/reports', icon: FileText, hint: 'All reports you have filed' },
        { label: 'New report', to: '/family/reports/new', icon: FilePlus2, hint: 'File a missing person report' },
      ],
    },
    {
      group: 'Account',
      items: [
        { label: 'Profile', to: '/family/profile', icon: UserRound, hint: 'Your details and contact information' },
        { label: 'Account security', to: '/family/security', icon: ShieldCheck, hint: 'Password, sessions and verification' },
        { label: 'Privacy settings', to: '/family/privacy', icon: Lock, hint: 'Control what is shared and with whom' },
        { label: 'Help & support', to: '/family/help', icon: LifeBuoy, hint: 'Guides and police helplines' },
      ],
    },
  ],
  police: [
    {
      group: 'Overview',
      items: [
        { label: 'Dashboard', to: '/police/dashboard', icon: Gauge, hint: 'Live command-centre overview' },
        { label: 'Missing person cases', to: '/police/cases', icon: FolderSearch, hint: 'All registered missing person cases' },
        { label: 'New reports', to: '/police/reports', icon: Inbox, hint: 'Incoming family submissions awaiting triage' },
      ],
    },
    {
      group: 'AI & monitoring',
      items: [
        { label: 'AI detection center', to: '/police/detections', icon: Sparkles, hint: 'Candidate matches awaiting review' },
        { label: 'Live CCTV monitoring', to: '/police/cctv', icon: Cctv, hint: 'Simulated camera grid — demo build' },
        { label: 'Map tracking', to: '/police/map', icon: Map, hint: 'Cameras, sightings and station coverage' },
        { label: 'Match verification', to: '/police/verify', icon: ClipboardCheck, hint: 'Human review of AI candidate matches' },
      ],
    },
    {
      group: 'Operations',
      items: [
        { label: 'Rescue operations', to: '/police/rescue', icon: Siren, hint: 'Dispatched teams and field updates' },
        { label: 'Investigation history', to: '/police/history', icon: History, hint: 'Closed cases and case audit trail' },
      ],
    },
    {
      group: 'Insight',
      items: [
        { label: 'Reports & analytics', to: '/police/analytics', icon: Activity, hint: 'Case and detection performance' },
        { label: 'Notifications', to: '/police/notifications', icon: Bell, hint: 'Alerts requiring officer attention' },
        { label: 'Officer profile', to: '/police/profile', icon: Shield, hint: 'Your badge, station and permissions' },
      ],
    },
  ],
  admin: [
    {
      group: 'Overview',
      items: [
        { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard, hint: 'Platform health and activity' },
      ],
    },
    {
      group: 'People & stations',
      items: [
        { label: 'User management', to: '/admin/users', icon: Users, hint: 'Family accounts and access status' },
        { label: 'Police officers', to: '/admin/officers', icon: ShieldCheck, hint: 'Officer accounts and assignments' },
        { label: 'Police stations', to: '/admin/stations', icon: Building2, hint: 'Stations, coverage and commanders' },
      ],
    },
    {
      group: 'Infrastructure',
      items: [
        { label: 'Camera management', to: '/admin/cameras', icon: Camera, hint: 'Registration, streams and health' },
        { label: 'AI model configuration', to: '/admin/ai-config', icon: Cpu, hint: 'Models, thresholds and tracking' },
        { label: 'System monitoring', to: '/admin/monitoring', icon: Activity, hint: 'Services, queues and API health' },
      ],
    },
    {
      group: 'Governance',
      items: [
        { label: 'Audit logs', to: '/admin/audit', icon: ScrollText, hint: 'Every sensitive change, recorded' },
        { label: 'Notification config', to: '/admin/notifications', icon: Bell, hint: 'Delivery channels and templates' },
        { label: 'Analytics', to: '/admin/analytics', icon: Gauge, hint: 'Platform-wide usage and outcomes' },
        { label: 'System settings', to: '/admin/settings', icon: Settings, hint: 'Retention, session and security policy' },
      ],
    },
  ],
}

export const ALL_NAV_ITEMS = Object.fromEntries(
  Object.entries(NAVIGATION).map(([role, groups]) => [role, groups.flatMap((group) => group.items)]),
)

export function findNavItem(role, pathname) {
  const items = ALL_NAV_ITEMS[role] || []
  return items
    .filter((item) => pathname === item.to || pathname.startsWith(`${item.to}/`))
    .sort((a, b) => b.to.length - a.to.length)[0]
}

export const ROLE_ICONS = { family: Users, police: ShieldAlert, admin: UserCog }
export const ROLE_LABELS = { family: 'Family / reporter', police: 'Police officer', admin: 'Administrator' }
export const EXTRA_ICONS = { MapPin, FileSearch, Radar, UserCog }
