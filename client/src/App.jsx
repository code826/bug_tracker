import React from 'react';
import { Navigate, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { AppShell } from './components/ui/AppShell';
import { Button } from './components/ui/Button';
import { Card } from './components/ui/Card';
import { LoadingState } from './components/ui/LoadingState';
import { ErrorState } from './components/ui/ErrorState';
import { EmptyState } from './components/ui/EmptyState';
import { BugForm } from './components/BugForm';
import { BugFilters } from './components/BugFilters';
import { BugTable } from './components/BugTable';
import { SeverityBadge } from './components/SeverityBadge';
import { BugStatusBadge } from './components/BugStatusBadge';
import { ProgressTimeline } from './components/ProgressTimeline';
import { AnalyticsCard } from './components/AnalyticsCard';
import {
  createBug,
  deleteBug,
  fetchBug,
  fetchBugTransitions,
  fetchBugs,
  updateBug,
  createBugTransition,
} from './api/bugsApi';
import { fetchReporters } from './api/reportersApi';
import {
  fetchAnalyticsFunnel,
  fetchAnalyticsAging,
  fetchAnalyticsRecentActivity,
  fetchAnalyticsSeverityDistribution,
  fetchAnalyticsProgressDistribution,
  fetchAnalyticsSummary,
  fetchAnalyticsWeeklySeverity,
} from './api/analyticsApi';
import { DATE_RANGES, PROGRESS_STAGES, SEVERITIES } from './lib/constants';
import {
  formatDate,
  formatDateTime,
  formatHours,
  getDateRangeLabel,
  getEmptyBugFormValues,
} from './lib/formatters';

function App() {
  const [theme, setTheme] = React.useState(() => {
    const saved = localStorage.getItem('bug-tracker-theme');
    if (saved) return saved;
    const hours = new Date().getHours();
    return hours >= 6 && hours < 18 ? 'light' : 'dark';
  });

  React.useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('bug-tracker-theme', theme);
  }, [theme]);

  function handleThemeToggle() {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'));
  }

  return (
    <AppShell
      theme={theme}
      onThemeToggle={handleThemeToggle}
      actions={
        <div className="header-actions">
          <NavLink to="/bugs/new" className="button button-primary">
            New bug
          </NavLink>
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/bugs" element={<BugsListPage />} />
        <Route path="/bugs/new" element={<BugCreatePage />} />
        <Route path="/bugs/:id" element={<BugDetailPage />} />
        <Route path="/bugs/:id/edit" element={<BugEditPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

function Icon({ name }) {
  const paths = {
    bug: (
      <>
        <path d="M8 8.5h8" />
        <path d="M9 5.5 7 3.5" />
        <path d="M15 5.5l2-2" />
        <path d="M12 6v14" />
        <path d="M7 12H4" />
        <path d="M20 12h-3" />
        <path d="M7.5 16 5 18.5" />
        <path d="M16.5 16 19 18.5" />
        <path d="M8 9.5c0-2.2 1.8-4 4-4s4 1.8 4 4v5.5c0 2.2-1.8 4-4 4s-4-1.8-4-4V9.5Z" />
      </>
    ),
    list: (
      <>
        <path d="M8 6h12" />
        <path d="M8 12h12" />
        <path d="M8 18h12" />
        <path d="M4 6h.01" />
        <path d="M4 12h.01" />
        <path d="M4 18h.01" />
      </>
    ),
    chart: (
      <>
        <path d="M4 19V5" />
        <path d="M4 19h16" />
        <path d="M8 16v-5" />
        <path d="M12 16V8" />
        <path d="M16 16v-9" />
      </>
    ),
  };

  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function DashboardPage() {
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [refreshToken, setRefreshToken] = React.useState(0);

  React.useEffect(() => {
    let active = true;

    async function loadHome() {
      setLoading(true);
      setError(null);
      try {
        const [summary, progressDistribution, recentActivity] = await Promise.all([
          fetchAnalyticsSummary(),
          fetchAnalyticsProgressDistribution(),
          fetchAnalyticsRecentActivity(4),
        ]);

        if (active) {
          setData({ summary, progressDistribution, recentActivity });
        }
      } catch (nextError) {
        if (active) {
          setError(nextError);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadHome();

    return () => {
      active = false;
    };
  }, [refreshToken]);

  return (
    <section className="page-stack">
      <header className="home-hero">
        <div className="home-copy">
          <p className="eyebrow">Bug tracking home</p>
          <h1 className="page-title">Triage what matters, ship what is ready.</h1>
          <p className="page-subtitle">
            A focused workspace for logging bugs, scanning release pressure, and moving the queue
            forward without opening the analytics console first.
          </p>
          <div className="home-actions">
            <NavLink to="/bugs/new" className="button button-primary">
              <Icon name="bug" />
              Create bug
            </NavLink>
            <NavLink to="/bugs" className="button button-secondary">
              <Icon name="list" />
              Review backlog
            </NavLink>
            <NavLink to="/analytics" className="button button-secondary">
              <Icon name="chart" />
              Open analytics
            </NavLink>
          </div>
        </div>

        <Card className="flow-board">
          <div className="flow-board-header">
            <div>
              <p className="eyebrow">Release flow</p>
              <h2>Live bug movement</h2>
            </div>
            <span>{PROGRESS_STAGES.length} stages</span>
          </div>
          <div className="bug-orbit" aria-hidden="true">
            <div className="scan-ring scan-ring-outer" />
            <div className="scan-ring scan-ring-inner" />
            <div className="bug-model">
              <span className="bug-antenna left" />
              <span className="bug-antenna right" />
              <span className="bug-body">
                <span className="bug-line" />
                <span className="bug-dot dot-one" />
                <span className="bug-dot dot-two" />
              </span>
              <span className="bug-leg leg-one" />
              <span className="bug-leg leg-two" />
              <span className="bug-leg leg-three" />
              <span className="bug-leg leg-four" />
            </div>
            <div className="bug-shadow" />
          </div>
          <div className="flow-lanes" aria-label="Bug progress stages">
            {PROGRESS_STAGES.map((stage, index) => (
              <div className="flow-lane" key={stage} style={{ '--lane-index': index }}>
                <span>{stage}</span>
                <strong>{data?.progressDistribution?.find((item) => item.label === stage)?.count ?? 0}</strong>
              </div>
            ))}
          </div>
        </Card>
      </header>

      {loading ? (
        <LoadingState
          title="Loading workspace"
          description="Preparing the current triage picture."
          kind="dashboard"
        />
      ) : error ? (
        <ErrorState
          title="Workspace unavailable"
          description={error.message}
          actionLabel="Retry"
          onAction={() => setRefreshToken((current) => current + 1)}
        />
      ) : (
        <>
          <section className="metric-grid home-metrics">
            <AnalyticsCard label="Active bugs" value={data.summary.totalBugs} accent="cyan" />
            <AnalyticsCard label="Critical" value={data.summary.criticalCount} accent="rose" />
            <AnalyticsCard label="Live" value={data.summary.totalLiveBugs} accent="emerald" />
            <AnalyticsCard
              label="Avg fix estimate"
              value={formatHours(data.summary.averageEstimatedFixHours)}
              accent="amber"
            />
          </section>

          <section className="home-work-grid">
            <Card className="home-panel">
              <p className="eyebrow">Next actions</p>
              <div className="action-list">
                <NavLink to="/bugs/new">
                  <Icon name="bug" />
                  <span>Log a new production issue</span>
                </NavLink>
                <NavLink to="/bugs">
                  <Icon name="list" />
                  <span>Filter by severity, reporter, or progress</span>
                </NavLink>
                <NavLink to="/analytics">
                  <Icon name="chart" />
                  <span>Inspect weekly severity and funnel health</span>
                </NavLink>
              </div>
            </Card>

            <Card className="home-panel">
              <p className="eyebrow">Recent movement</p>
              <RecentActivityList items={data.recentActivity} />
            </Card>
          </section>
        </>
      )}
    </section>
  );
}

function AnalyticsPage() {
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [dateRange, setDateRange] = React.useState('thisMonth');
  const [refreshToken, setRefreshToken] = React.useState(0);
  const [selectedProgress, setSelectedProgress] = React.useState(null);
  const [selectedWeeklySeverity, setSelectedWeeklySeverity] = React.useState(null);
  const [userWeeklyExpanded, setUserWeeklyExpanded] = React.useState(null);

  React.useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [
          summary,
          severityDistribution,
          progressDistribution,
          weeklySeverity,
          funnel,
          aging,
          recentActivity,
        ] = await Promise.all([
          fetchAnalyticsSummary(),
          fetchAnalyticsSeverityDistribution(),
          fetchAnalyticsProgressDistribution(),
          fetchAnalyticsWeeklySeverity(dateRange),
          fetchAnalyticsFunnel(),
          fetchAnalyticsAging('progress'),
          fetchAnalyticsRecentActivity(8),
        ]);

        if (!active) {
          return;
        }

        setData({
          summary,
          severityDistribution,
          progressDistribution,
          weeklySeverity,
          funnel,
          aging,
          recentActivity,
        });
      } catch (nextError) {
        if (active) {
          setError(nextError);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [dateRange, refreshToken]);

  const defaultExpanded = !!(data?.weeklySeverity && data.weeklySeverity.length > 5);
  const isWeeklyExpanded = userWeeklyExpanded !== null ? userWeeklyExpanded : defaultExpanded;

  return (
    <section className="page-stack">
      <header className="page-hero">
        <div>
          <p className="eyebrow">Analytics console</p>
          <h1 className="page-title">Bug analytics</h1>
          <p className="page-subtitle">
            Investigate progress distribution, weekly severity pressure, aging, and release
            funnel movement from one dedicated analysis surface.
          </p>
        </div>
        <div className="hero-controls">
          <label className="field field-inline">
            <span className="field-label">Analytics range</span>
            <select
              className="select"
              value={dateRange}
              onChange={(event) => setDateRange(event.target.value)}
            >
              {DATE_RANGES.map((range) => (
                <option key={range.value} value={range.value}>
                  {range.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      {loading ? (
        <LoadingState
          title="Loading analytics"
          description="Pulling the operational picture together."
          kind="dashboard"
        />
      ) : error ? (
        <ErrorState
          title="Analytics unavailable"
          description={error.message}
          actionLabel="Retry"
          onAction={() => setRefreshToken((current) => current + 1)}
        />
      ) : (
        <>
          <section className="metric-grid">
            <AnalyticsCard label="Total bugs" value={data.summary.totalBugs} accent="cyan" />
            <AnalyticsCard label="Live bugs" value={data.summary.totalLiveBugs} accent="emerald" />
            <AnalyticsCard
              label="Critical"
              value={data.summary.criticalCount}
              accent="rose"
            />
            <AnalyticsCard
              label="Avg fix hours"
              value={formatHours(data.summary.averageEstimatedFixHours)}
              accent="amber"
              footnote="Average estimate across active bugs"
            />
            <AnalyticsCard
              label="Recent transitions"
              value={data.summary.recentTransitionCount}
              accent="slate"
            />
            <AnalyticsCard
              label="Dev to live"
              value={formatHours(data.summary.averageInDevelopmentToLiveHours)}
              accent="gold"
              footnote="Mean time from development start to release"
            />
          </section>

          {/* Section 1: Range-Based Performance */}
          <div className="section-divider">
            <h3 className="section-title">Range-Based Performance</h3>
            <p className="section-subtitle">
              Metrics in this section respond to the selected analytics range filter above.
            </p>
          </div>

          <section className="dashboard-grid">
            {isWeeklyExpanded ? (
              <>
                {/* Render expanded Weekly Severity chart first (span 12) */}
                <ChartCard
                  title="Weekly severity pressure"
                  description={`Bugs reported in ${getDateRangeLabel(dateRange).toLowerCase()}.`}
                  className="chart-card-full"
                  actions={
                    <button
                      type="button"
                      className="btn-toggle-expand"
                      onClick={() => setUserWeeklyExpanded(false)}
                      aria-label="Collapse weekly chart"
                    >
                      <svg
                        className="icon-sm"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        style={{ width: '14px', height: '14px' }}
                      >
                        <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7" />
                      </svg>
                      <span>Collapse</span>
                    </button>
                  }
                >
                  <WeeklySeverityChart
                    weeks={data.weeklySeverity}
                    selectedSeverity={selectedWeeklySeverity}
                    onSelectSeverity={(severity) =>
                      setSelectedWeeklySeverity((current) => (current === severity ? null : severity))
                    }
                  />
                </ChartCard>

                {/* Render Progress Distribution below (span 12) */}
                <ChartCard
                  title="Progress distribution"
                  description="Canonical release stages across the backlog."
                  className="chart-card-full"
                >
                  <ProgressPieChart
                    items={data.progressDistribution}
                    selected={selectedProgress}
                    onSelect={(label) => setSelectedProgress((current) => (current === label ? null : label))}
                  />
                </ChartCard>
              </>
            ) : (
              <>
                {/* Render Progress Distribution first (span 5) */}
                <ChartCard
                  title="Progress distribution"
                  description="Canonical release stages across the backlog."
                  className="chart-span"
                >
                  <ProgressPieChart
                    items={data.progressDistribution}
                    selected={selectedProgress}
                    onSelect={(label) => setSelectedProgress((current) => (current === label ? null : label))}
                  />
                </ChartCard>

                {/* Render Weekly Severity second (span 7) */}
                <ChartCard
                  title="Weekly severity pressure"
                  description={`Bugs reported in ${getDateRangeLabel(dateRange).toLowerCase()}.`}
                  className="chart-span-7"
                  actions={
                    <button
                      type="button"
                      className="btn-toggle-expand"
                      onClick={() => setUserWeeklyExpanded(true)}
                      aria-label="Expand weekly chart"
                    >
                      <svg
                        className="icon-sm"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        style={{ width: '14px', height: '14px' }}
                      >
                        <path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3" />
                      </svg>
                      <span>Expand</span>
                    </button>
                  }
                >
                  <WeeklySeverityChart
                    weeks={data.weeklySeverity}
                    selectedSeverity={selectedWeeklySeverity}
                    onSelectSeverity={(severity) =>
                      setSelectedWeeklySeverity((current) => (current === severity ? null : severity))
                    }
                  />
                </ChartCard>
              </>
            )}
          </section>

          {/* Section 2: Global Backlog Metrics */}
          <div className="section-divider">
            <h3 className="section-title">Global Backlog Metrics</h3>
            <p className="section-subtitle">
              Structural distributions, queue aging, and lifetime performance metrics across the entire history.
            </p>
          </div>

          <section className="dashboard-grid">
            <ChartCard
              title="Release funnel"
              description="How the backlog narrows as bugs move toward live."
              className="chart-span-6"
            >
              <FunnelChart items={data.funnel} />
            </ChartCard>

            <ChartCard
              title="Severity distribution"
              description="Current active bugs by impact level."
              className="chart-span-6"
            >
              <SeverityDistribution items={data.severityDistribution} />
            </ChartCard>

            <ChartCard
              title="Backlog aging"
              description="Average and maximum age by progress stage."
              className="chart-span-6"
            >
              <AgingList items={data.aging} />
            </ChartCard>

            <ChartCard
              title="Recent activity"
              description="Latest progress transitions."
              className="chart-span-6"
            >
              <RecentActivityList items={data.recentActivity} />
            </ChartCard>
          </section>

          <Card className="callout-card">
            <div className="callout-copy">
              <p className="eyebrow">Operational note</p>
              <h2>Ship from a single source of truth.</h2>
              <p>
                Severity and progress filters, release-stage charts, and reporter data all
                resolve from the same API contract so the list and the dashboard never diverge.
              </p>
            </div>
            <div className="callout-meta">
              <span className="meta-chip">Environment-ready deployment</span>
              <span className="meta-chip">{PROGRESS_STAGES.length} progress stages</span>
              <span className="meta-chip">{SEVERITIES.length} severity levels</span>
            </div>
          </Card>
        </>
      )}
    </section>
  );
}

function BugsListPage() {
  const navigate = useNavigate();
  const [bugs, setBugs] = React.useState([]);
  const [reporters, setReporters] = React.useState([]);
  const [meta, setMeta] = React.useState({ page: 1, limit: 12, total: 0 });
  const [loading, setLoading] = React.useState(true);
  const [loadingReporters, setLoadingReporters] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [reporterError, setReporterError] = React.useState(null);
  const [filters, setFilters] = React.useState({
    search: '',
    severity: [],
    progress: [],
    dateRange: 'allTime',
    reporterName: '',
    sortBy: 'dateReported',
    sortOrder: 'desc',
    page: 1,
    limit: 12,
  });

  React.useEffect(() => {
    let active = true;

    async function loadBugs() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetchBugs(filters);
        if (!active) {
          return;
        }
        setBugs(response.items);
        setMeta(response.meta);
      } catch (nextError) {
        if (active) {
          setError(nextError);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadBugs();

    return () => {
      active = false;
    };
  }, [filters]);

  React.useEffect(() => {
    let active = true;

    async function loadReportersList() {
      setLoadingReporters(true);
      setReporterError(null);
      try {
        const items = await fetchReporters();
        if (active) {
          setReporters(items);
        }
      } catch (nextError) {
        if (active) {
          setReporterError(nextError);
        }
      } finally {
        if (active) {
          setLoadingReporters(false);
        }
      }
    }

    loadReportersList();

    return () => {
      active = false;
    };
  }, []);

  function updateFilters(nextValue) {
    setFilters((current) => ({
      ...current,
      ...nextValue,
      page: nextValue.page ? nextValue.page : nextValue.search || nextValue.reporterName || nextValue.severity || nextValue.progress || nextValue.dateRange ? 1 : current.page,
    }));
  }

  async function handleDeleteBug(bug) {
    if (!window.confirm(`Delete "${bug.title}"? This will soft delete the bug.`)) {
      return;
    }

    try {
      await deleteBug(bug.id);
      setFilters((current) => ({ ...current }));
    } catch (nextError) {
      setError(nextError);
    }
  }

  return (
    <section className="page-stack">
      <header className="page-hero">
        <div>
          <p className="eyebrow">Backlog operations</p>
          <h1 className="page-title">Bug list</h1>
          <p className="page-subtitle">
            Search, filter, and move through the bug queue with a stable triage surface.
          </p>
        </div>
        <div className="hero-controls">
          <Button onClick={() => navigate('/bugs/new')}>Create bug</Button>
        </div>
      </header>

      <BugFilters
        filters={filters}
        reporters={reporters}
        loadingReporters={loadingReporters}
        reporterError={reporterError}
        onChange={updateFilters}
        onClear={() =>
          setFilters({
            search: '',
            severity: [],
            progress: [],
            dateRange: 'allTime',
            reporterName: '',
            sortBy: 'dateReported',
            sortOrder: 'desc',
            page: 1,
            limit: 12,
          })
        }
      />

      {loading ? (
        <LoadingState
          title="Loading bugs"
          description="Building the backlog view and cross-filtered rows."
          kind="list"
        />
      ) : error ? (
        <ErrorState
          title="Bug list unavailable"
          description={error.message}
          actionLabel="Retry"
          onAction={() => setFilters((current) => ({ ...current }))}
        />
      ) : bugs.length === 0 ? (
        <EmptyState
          title="No bugs matched"
          description="Adjust the filters or create the first bug for this scope."
          actionLabel="Create bug"
          onAction={() => navigate('/bugs/new')}
        />
      ) : (
        <BugTable
          bugs={bugs}
          meta={meta}
          filters={filters}
          onSort={(sortBy) =>
            setFilters((current) => ({
              ...current,
              sortBy,
              sortOrder:
                current.sortBy === sortBy && current.sortOrder === 'asc' ? 'desc' : 'asc',
              page: 1,
            }))
          }
          onChangePage={(page) => setFilters((current) => ({ ...current, page }))}
          onView={(id) => navigate(`/bugs/${id}`)}
          onEdit={(id) => navigate(`/bugs/${id}/edit`)}
          onDelete={handleDeleteBug}
        />
      )}
    </section>
  );
}

function BugCreatePage() {
  const navigate = useNavigate();
  const [saving, setSaving] = React.useState(false);
  const [serverError, setServerError] = React.useState(null);

  async function handleSubmit(values) {
    setSaving(true);
    setServerError(null);
    try {
      const bug = await createBug(values);
      navigate(`/bugs/${bug.id}`);
    } catch (error) {
      setServerError(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="page-stack">
      <header className="page-hero">
        <div>
          <p className="eyebrow">New bug intake</p>
          <h1 className="page-title">Create bug</h1>
          <p className="page-subtitle">Capture the issue cleanly so triage starts with context.</p>
        </div>
      </header>
      <BugForm
        mode="create"
        initialValues={getEmptyBugFormValues()}
        onSubmit={handleSubmit}
        isSaving={saving}
        serverError={serverError}
        submitLabel="Create bug"
        onCancel={() => navigate('/bugs')}
      />
    </section>
  );
}

function BugEditPage() {
  const navigate = useNavigate();
  const { id: bugId } = useParams();
  const [bug, setBug] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [saving, setSaving] = React.useState(false);
  const [serverError, setServerError] = React.useState(null);

  React.useEffect(() => {
    let active = true;
    async function loadBug() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetchBug(bugId);
        if (active) {
          setBug(response);
        }
      } catch (nextError) {
        if (active) {
          setError(nextError);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadBug();
    return () => {
      active = false;
    };
  }, [bugId]);

  async function handleSubmit(values) {
    setSaving(true);
    setServerError(null);
    try {
      const nextBug = await updateBug(bugId, values);
      navigate(`/bugs/${nextBug.id}`);
    } catch (nextError) {
      setServerError(nextError);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <LoadingState
        title="Loading bug"
        description="Pulling the current state before editing."
        kind="form"
      />
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Bug not available"
        description={error.message}
        actionLabel="Back to list"
        onAction={() => navigate('/bugs')}
      />
    );
  }

  return (
    <section className="page-stack">
      <header className="page-hero">
        <div>
          <p className="eyebrow">Change control</p>
          <h1 className="page-title">Edit bug</h1>
          <p className="page-subtitle">Update the record while preserving its triage history.</p>
        </div>
      </header>
      <BugForm
        mode="edit"
        initialValues={bug}
        onSubmit={handleSubmit}
        isSaving={saving}
        serverError={serverError}
        submitLabel="Save changes"
        onCancel={() => navigate(`/bugs/${bugId}`)}
      />
    </section>
  );
}

function BugDetailPage() {
  const navigate = useNavigate();
  const { id: bugId } = useParams();
  const [bug, setBug] = React.useState(null);
  const [transitions, setTransitions] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [saving, setSaving] = React.useState(false);
  const [transitionForm, setTransitionForm] = React.useState({
    toProgress: '',
    note: '',
  });
  const [transitionError, setTransitionError] = React.useState(null);
  const [transitionSaving, setTransitionSaving] = React.useState(false);

  const loadDetail = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [bugResponse, transitionResponse] = await Promise.all([
        fetchBug(bugId),
        fetchBugTransitions(bugId),
      ]);
      setBug(bugResponse);
      setTransitions(transitionResponse);
      setTransitionForm((current) => ({
        ...current,
        toProgress: current.toProgress || bugResponse.progress,
      }));
    } catch (nextError) {
      setError(nextError);
    } finally {
      setLoading(false);
    }
  }, [bugId]);

  React.useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  async function handleDelete() {
    if (!window.confirm(`Delete "${bug.title}"?`)) {
      return;
    }
    setSaving(true);
    try {
      await deleteBug(bugId);
      navigate('/bugs');
    } catch (nextError) {
      setError(nextError);
    } finally {
      setSaving(false);
    }
  }

  async function handleTransitionSubmit(event) {
    event.preventDefault();
    setTransitionSaving(true);
    setTransitionError(null);
    try {
      await createBugTransition(bugId, transitionForm);
      await loadDetail();
      setTransitionForm({ toProgress: '', note: '' });
    } catch (nextError) {
      setTransitionError(nextError);
    } finally {
      setTransitionSaving(false);
    }
  }

  if (loading) {
    return (
      <LoadingState
        title="Loading bug details"
        description="Assembling the issue record and timeline."
        kind="detail"
      />
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Bug detail unavailable"
        description={error.message}
        actionLabel="Back to list"
        onAction={() => navigate('/bugs')}
      />
    );
  }

  return (
    <section className="page-stack">
      <header className="detail-hero">
        <div className="detail-main">
          <p className="eyebrow">Bug dossier</p>
          <h1 className="page-title">{bug.title}</h1>
          <div className="detail-badges">
            <SeverityBadge severity={bug.severity} />
            <BugStatusBadge progress={bug.progress} />
            <span className="meta-chip">Reporter: {bug.reporterName}</span>
            <span className="meta-chip">Estimated fix: {formatHours(bug.estimatedFixHours)}</span>
            <span className="meta-chip">Reported {formatDate(bug.dateReported)}</span>
          </div>
        </div>
        <div className="detail-actions">
          <Button variant="secondary" onClick={() => navigate('/bugs')}>
            Back
          </Button>
          <Button variant="secondary" onClick={() => navigate(`/bugs/${bug.id}/edit`)}>
            Edit
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={saving}>
            Delete
          </Button>
        </div>
      </header>

      <div className="detail-grid">
        <Card className="detail-panel">
          <h2>Record</h2>
          <dl className="detail-dl">
            <div>
              <dt>Title</dt>
              <dd>{bug.title}</dd>
            </div>
            <div>
              <dt>Severity</dt>
              <dd>
                <SeverityBadge severity={bug.severity} />
              </dd>
            </div>
            <div>
              <dt>Progress</dt>
              <dd>
                <BugStatusBadge progress={bug.progress} />
              </dd>
            </div>
            <div>
              <dt>Reporter</dt>
              <dd>{bug.reporterName}</dd>
            </div>
            <div>
              <dt>Estimate</dt>
              <dd>{formatHours(bug.estimatedFixHours)}</dd>
            </div>
            <div>
              <dt>Reported</dt>
              <dd>{formatDateTime(bug.dateReported)}</dd>
            </div>
          </dl>
        </Card>

        <Card className="detail-panel">
          <h2>Progress action</h2>
          <form className="stack" onSubmit={handleTransitionSubmit}>
            <label className="field">
              <span className="field-label">Move to</span>
              <select
                className="select"
                value={transitionForm.toProgress}
                onChange={(event) =>
                  setTransitionForm((current) => ({ ...current, toProgress: event.target.value }))
                }
              >
                <option value="">Select a stage</option>
                {PROGRESS_STAGES.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Transition note</span>
              <textarea
                className="textarea"
                rows={4}
                value={transitionForm.note}
                onChange={(event) =>
                  setTransitionForm((current) => ({ ...current, note: event.target.value }))
                }
                placeholder="Example: QA confirmed the fix on Safari 17."
              />
            </label>
            {transitionError ? <p className="error-text">{transitionError.message}</p> : null}
            <Button type="submit" disabled={transitionSaving || !transitionForm.toProgress}>
              {transitionSaving ? 'Updating...' : 'Record transition'}
            </Button>
          </form>
        </Card>
      </div>

      <Card className="detail-panel timeline-panel">
        <h2>Progress timeline</h2>
        <ProgressTimeline transitions={transitions} />
      </Card>
    </section>
  );
}

function ChartCard({ title, description, children, className = '', actions = null }) {
  return (
    <Card className={`chart-card ${className}`}>
      <div className="chart-header">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        {actions && <div className="chart-actions">{actions}</div>}
      </div>
      {children}
    </Card>
  );
}

function ProgressPieChart({ items, selected, onSelect }) {
  if (!items.length) {
    return <EmptyState compact title="No progress data" description="The selected scope has no bugs yet." />;
  }

  const visibleItems = selected ? items.filter((item) => item.label === selected) : items;
  const total = visibleItems.reduce((sum, item) => sum + item.count, 0);
  const safeTotal = total || 1;
  let offset = 0;
  return (
    <div className="pie-chart">
      <div className="pie-visual" aria-label="Progress distribution chart">
        <svg viewBox="0 0 160 160" role="img" aria-hidden="true">
          <circle cx="80" cy="80" r="54" className="pie-track" />
          {visibleItems.map((item) => {
            const dash = (item.count / safeTotal) * 339.292;
            const node = (
              <circle
                key={item.label}
                cx="80"
                cy="80"
                r="54"
                className="pie-segment"
                stroke={item.color}
                strokeDasharray={`${dash} ${339.292 - dash}`}
                strokeDashoffset={-offset}
                onClick={() => onSelect(item.label)}
              />
            );
            offset += dash;
            return node;
          })}
        </svg>
        <div className="pie-center">
          <strong>{total}</strong>
          <span>{selected || 'all bugs'}</span>
        </div>
      </div>
      <div className="legend-list chart-control-list">
        {items.map((item) => (
          <button
            type="button"
            className={`legend-row chart-control ${selected === item.label ? 'active' : ''}`}
            key={item.label}
            onClick={() => onSelect(item.label)}
          >
            <span className="legend-swatch" style={{ background: item.color }} />
            <span>{item.label}</span>
            <strong>{item.count}</strong>
          </button>
        ))}
      </div>
    </div>
  );
}

function WeeklySeverityChart({ weeks, selectedSeverity, onSelectSeverity }) {
  if (!weeks.length) {
    return <EmptyState compact title="No weekly severity data" description="There is nothing to chart for this range." />;
  }

  const visibleSeverities = selectedSeverity ? [selectedSeverity] : SEVERITIES;
  const weekTotals = weeks.map((week) =>
    visibleSeverities.reduce((sum, severity) => sum + (week[severity] || 0), 0),
  );
  const maxCount = Math.max(...weekTotals, 1);
  const axisTicks = [maxCount, Math.ceil(maxCount * 0.75), Math.ceil(maxCount * 0.5), Math.ceil(maxCount * 0.25), 0]
    .filter((value, index, values) => values.indexOf(value) === index);

  return (
    <div className="interactive-chart">
      <div className="severity-pills" aria-label="Filter weekly report by severity">
        {SEVERITIES.map((severity) => (
          <button
            key={severity}
            type="button"
            className={`severity-pill ${selectedSeverity === severity ? 'active' : ''}`}
            onClick={() => onSelectSeverity(severity)}
          >
            <span style={{ background: severityColors[severity] }} />
            {severity}
          </button>
        ))}
      </div>
      <div className="weekly-chart-frame">
        <div className="weekly-y-axis" aria-hidden="true">
          {axisTicks.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
        <div className="weekly-chart">
          {weeks.map((week) => (
            <div className="weekly-column" key={week.label}>
              <div className="weekly-stack" aria-label={`${week.label} weekly severity chart`}>
                {visibleSeverities.map((severity) => {
                    const value = week[severity] || 0;
                    return (
                      <button
                        type="button"
                        key={severity}
                        className="weekly-segment"
                        style={{
                          height: `${Math.max((value / maxCount) * 100, value > 0 ? 4 : 0)}%`,
                          background: `linear-gradient(180deg, ${severityColors[severity]} 0%, ${severityColors[severity]}cc 100%)`,
                        }}
                        title={`${severity}: ${value}`}
                        onClick={() => onSelectSeverity(severity)}
                      />
                    );
                  })}
              </div>
              <span className="weekly-label">
                <strong>{week.weekLabel || week.label}</strong>
                <small>{week.monthLabel || week.rangeLabel}</small>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FunnelChart({ items }) {
  if (!items.length) {
    return <EmptyState compact title="No funnel data" description="Release-stage counts are unavailable for this scope." />;
  }

  const max = Math.max(...items.map((item) => item.count), 1);
  return (
    <div className="funnel-list">
      {items.map((item) => {
        const width = Math.max((item.count / max) * 100, 18);
        return (
          <div className="funnel-row" key={item.label}>
            <div className="funnel-meta">
              <strong>{item.label}</strong>
              <span>{item.count}</span>
            </div>
            <div className="funnel-track">
              <div
                className="funnel-fill"
                style={{
                  width: `${width}%`,
                  background: item.color,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SeverityDistribution({ items }) {
  if (!items.length) {
    return <EmptyState compact title="No severity data" description="Impact counts will appear here." />;
  }

  const max = Math.max(...items.map((item) => item.count), 1);
  return (
    <div className="severity-bars">
      {items.map((item) => (
        <div className="severity-bar-row" key={item.label}>
          <div className="funnel-meta">
            <strong>{item.label}</strong>
            <span>{item.count}</span>
          </div>
          <div className="funnel-track">
            <div
              className="funnel-fill"
              style={{
                width: `${Math.max((item.count / max) * 100, item.count > 0 ? 12 : 0)}%`,
                background: item.color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function AgingList({ items }) {
  if (!items.length) {
    return <EmptyState compact title="No aging data" description="Age metrics will appear here." />;
  }

  return (
    <div className="aging-list">
      {items.map((item) => (
        <article className="activity-item" key={item.label}>
          <div>
            <strong>{item.label}</strong>
            <p>{item.count} active bugs</p>
          </div>
          <time>
            avg {item.averageAgeDays.toFixed(1)}d / max {item.maxAgeDays.toFixed(1)}d
          </time>
        </article>
      ))}
    </div>
  );
}

function RecentActivityList({ items }) {
  if (!items.length) {
    return <EmptyState compact title="No recent transitions" description="Activity will appear here." />;
  }

  return (
    <div className="activity-list">
      {items.map((item) => (
        <article className="activity-item" key={`${item.bugId}-${item.changedAt}`}>
          <div>
            <strong>{item.bugTitle}</strong>
            <p>
              {item.reporterName} moved from {item.fromProgress || 'Created'} to {item.toProgress}
            </p>
          </div>
          <time>{formatDateTime(item.changedAt)}</time>
        </article>
      ))}
    </div>
  );
}

const severityColors = {
  Critical: '#ff667a',
  High: '#ff9f43',
  Medium: '#ffd166',
  Low: '#7bd389',
  Trivial: '#7f8ca4',
};

export default App;
