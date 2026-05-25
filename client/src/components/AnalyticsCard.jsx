import React from 'react';
import { Card } from './ui/Card';

export function AnalyticsCard({ label, value, footnote, accent = 'cyan' }) {
  return (
    <Card className={`metric-card accent-${accent}`}>
      <p>{label}</p>
      <strong>{value}</strong>
      {footnote ? <span>{footnote}</span> : null}
    </Card>
  );
}
