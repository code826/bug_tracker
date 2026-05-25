import React from 'react';
import { cn } from '../../lib/formatters';

export function Card({ className, children }) {
  return <section className={cn('card', className)}>{children}</section>;
}
