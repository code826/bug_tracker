import React from 'react';
import { progressMeta } from '../lib/constants';

export function BugStatusBadge({ progress }) {
  const meta = progressMeta[progress] || progressMeta['Not Started'];
  return (
    <span className={`badge badge-${meta.tone}`} style={{ '--badge-color': meta.color }}>
      {progress}
    </span>
  );
}
