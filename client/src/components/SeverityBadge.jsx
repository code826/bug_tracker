import React from 'react';
import { severityMeta } from '../lib/constants';

export function SeverityBadge({ severity }) {
  const meta = severityMeta[severity] || severityMeta.Medium;
  return (
    <span className={`badge badge-${meta.tone}`} style={{ '--badge-color': meta.color }}>
      {severity}
    </span>
  );
}
