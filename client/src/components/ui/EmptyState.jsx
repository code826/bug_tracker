import React from 'react';
import { Button } from './Button';

export function EmptyState({ title, description, actionLabel, onAction, compact = false }) {
  return (
    <div className={`state state-empty ${compact ? 'compact' : ''}`}>
      <strong>{title}</strong>
      <p>{description}</p>
      {actionLabel ? <Button onClick={onAction}>{actionLabel}</Button> : null}
    </div>
  );
}
