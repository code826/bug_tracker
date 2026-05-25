import React from 'react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { BugStatusBadge } from './BugStatusBadge';
import { SeverityBadge } from './SeverityBadge';
import { formatDate, formatDateTime, formatHours } from '../lib/formatters';

export function BugTable({ bugs, meta, filters, onSort, onChangePage, onView, onEdit, onDelete }) {
  const total = Number(meta.total ?? bugs.length);
  const page = Number(meta.page ?? filters.page ?? 1);
  const limit = Number(meta.limit ?? filters.limit ?? 12);
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  const sortLabel = (field) =>
    filters.sortBy === field ? (filters.sortOrder === 'asc' ? '↑' : '↓') : '';
  const SortHeader = ({ field, children }) => (
    <button type="button" className="sort-header" onClick={() => onSort(field)}>
      {children} <span>{sortLabel(field)}</span>
    </button>
  );

  return (
    <div className="bug-table-wrap">
      <Card className="table-card">
        <div className="table-meta">
          <strong>{total} bugs</strong>
          <span>
            Page {page} of {totalPages}
          </span>
        </div>

        <div className="desktop-table">
          <table className="bug-table">
            <thead>
              <tr>
                <th><SortHeader field="title">Title</SortHeader></th>
                <th><SortHeader field="severity">Severity</SortHeader></th>
                <th><SortHeader field="progress">Progress</SortHeader></th>
                <th><SortHeader field="reporterName">Reporter</SortHeader></th>
                <th><SortHeader field="estimatedFixHours">Estimate</SortHeader></th>
                <th><SortHeader field="dateReported">Reported</SortHeader></th>
                <th />
              </tr>
            </thead>
            <tbody>
              {bugs.map((bug) => (
                <tr key={bug.id}>
                  <td>
                    <button type="button" className="table-link" onClick={() => onView(bug.id)}>
                      {bug.title}
                    </button>
                  </td>
                  <td>
                    <SeverityBadge severity={bug.severity} />
                  </td>
                  <td>
                    <BugStatusBadge progress={bug.progress} />
                  </td>
                  <td>{bug.reporterName}</td>
                  <td>{formatHours(bug.estimatedFixHours)}</td>
                  <td>{formatDate(bug.dateReported)}</td>
                  <td>
                    <div className="row-actions">
                      <Button variant="ghost" onClick={() => onView(bug.id)}>
                        View
                      </Button>
                      <Button variant="ghost" onClick={() => onEdit(bug.id)}>
                        Edit
                      </Button>
                      <Button variant="ghost" onClick={() => onDelete(bug)}>
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mobile-bug-list">
          {bugs.map((bug) => (
            <Card className="bug-row" key={bug.id}>
              <div className="bug-row-head">
                <button type="button" className="table-link" onClick={() => onView(bug.id)}>
                  {bug.title}
                </button>
                <SeverityBadge severity={bug.severity} />
              </div>
              <div className="bug-row-meta">
                <BugStatusBadge progress={bug.progress} />
                <span>{bug.reporterName}</span>
                <span>{formatHours(bug.estimatedFixHours)}</span>
                <span>{formatDateTime(bug.dateReported)}</span>
              </div>
              <div className="bug-row-actions">
                <Button variant="secondary" onClick={() => onView(bug.id)}>
                  View
                </Button>
                <Button variant="secondary" onClick={() => onEdit(bug.id)}>
                  Edit
                </Button>
                <Button variant="secondary" onClick={() => onDelete(bug)}>
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <div className="pagination">
          <Button
            variant="secondary"
            disabled={page <= 1}
            onClick={() => onChangePage(Math.max(page - 1, 1))}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            disabled={page >= totalPages}
            onClick={() => onChangePage(Math.min(page + 1, totalPages))}
          >
            Next
          </Button>
        </div>
      </Card>
    </div>
  );
}
