import React from 'react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { DATE_RANGES, PROGRESS_STAGES, SEVERITIES } from '../lib/constants';
import { cn, createProgressMap, createSeverityMap } from '../lib/formatters';

export function BugFilters({
  filters,
  reporters,
  loadingReporters,
  reporterError,
  onChange,
  onClear,
}) {
  const severityMap = createSeverityMap(filters.severity);
  const progressMap = createProgressMap(filters.progress);

  function toggleSeverity(value) {
    const next = severityMap[value]
      ? filters.severity.filter((item) => item !== value)
      : [...filters.severity, value];
    onChange({ severity: next, page: 1 });
  }

  function toggleProgress(value) {
    const next = progressMap[value]
      ? filters.progress.filter((item) => item !== value)
      : [...filters.progress, value];
    onChange({ progress: next, page: 1 });
  }

  return (
    <Card className="filters-card">
      <div className="filters-grid">
        <label className="field field-span-2">
          <span className="field-label">Search</span>
          <input
            className="input"
            value={filters.search}
            onChange={(event) => onChange({ search: event.target.value, page: 1 })}
            placeholder="Title, reporter, or keyword"
          />
        </label>

        <label className="field">
          <span className="field-label">Reporter</span>
          <select
            className="select"
            value={filters.reporterName}
            onChange={(event) => onChange({ reporterName: event.target.value, page: 1 })}
            disabled={loadingReporters}
          >
            <option value="">All reporters</option>
            {reporters.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          {reporterError ? <span className="field-error">Reporter filter unavailable</span> : null}
        </label>

        <label className="field">
          <span className="field-label">Date range</span>
          <select
            className="select"
            value={filters.dateRange}
            onChange={(event) => onChange({ dateRange: event.target.value, page: 1 })}
          >
            {DATE_RANGES.map((range) => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="filters-chips">
        <MultiSelectGroup
          title="Severity"
          values={filters.severity}
          options={SEVERITIES}
          onToggle={toggleSeverity}
        />
        <MultiSelectGroup
          title="Progress"
          values={filters.progress}
          options={PROGRESS_STAGES}
          onToggle={toggleProgress}
        />
        <div className="filters-actions">
          <Button variant="secondary" onClick={onClear}>
            Clear
          </Button>
        </div>
      </div>
    </Card>
  );
}

function MultiSelectGroup({ title, values, options, onToggle }) {
  return (
    <details className="multi-select">
      <summary>
        <span>{title}</span>
        <strong>{values.length ? `${values.length} selected` : 'All'}</strong>
      </summary>
      <div className="multi-select-panel">
        {options.map((option) => (
          <label className="multi-option" key={option}>
            <input type="checkbox" checked={values.includes(option)} onChange={() => onToggle(option)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </details>
  );
}
