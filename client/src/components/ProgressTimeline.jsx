import React from 'react';
import { formatDateTime } from '../lib/formatters';
import { BugStatusBadge } from './BugStatusBadge';
import { EmptyState } from './ui/EmptyState';

export function ProgressTimeline({ transitions }) {
  if (!transitions.length) {
    return (
      <EmptyState
        compact
        title="No progress history"
        description="This bug has not recorded transitions yet."
      />
    );
  }

  return (
    <ol className="timeline">
      {transitions.map((transition) => (
        <li className="timeline-item" key={transition.id || `${transition.toProgress}-${transition.changedAt}`}>
          <div className="timeline-node" />
          <div className="timeline-body">
            <div className="timeline-head">
              <BugStatusBadge progress={transition.toProgress} />
              <time>{formatDateTime(transition.changedAt)}</time>
            </div>
            <p className="timeline-flow">
              {transition.fromProgress || 'Created'} → {transition.toProgress}
            </p>
            {transition.note ? <p className="timeline-note">{transition.note}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
