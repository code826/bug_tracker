import React from 'react';
import { Button } from './Button';

export function ErrorState({ title, description, actionLabel, onAction }) {
  return (
    <div className="state state-error">
      <strong>{title}</strong>
      <p>{description}</p>
      {actionLabel ? (
        <Button onClick={onAction} variant="secondary">
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
