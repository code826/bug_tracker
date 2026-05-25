import React from 'react';

export function LoadingState({ title, description, kind = 'list' }) {
  return (
    <div className={`state state-loading state-${kind}`}>
      <div className="skeleton-line wide" />
      <div className="skeleton-line" />
      <div className="skeleton-grid">
        {Array.from({ length: kind === 'dashboard' ? 6 : 4 }).map((_, index) => (
          <div className="skeleton-card" key={index}>
            <div className="skeleton-line short" />
            <div className="skeleton-block" />
          </div>
        ))}
      </div>
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  );
}
