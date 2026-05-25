import React from 'react';
import { cn } from '../../lib/formatters';

export function Button({
  as: Component = 'button',
  className,
  variant = 'primary',
  type = 'button',
  ...props
}) {
  return (
    <Component
      type={Component === 'button' ? type : undefined}
      className={cn('button', `button-${variant}`, className)}
      {...props}
    />
  );
}
