import '@testing-library/jest-dom';
import { vi } from 'vitest';

// jsdom doesn't implement scrollTo
if (typeof Element !== 'undefined') Element.prototype.scrollTo = vi.fn();
if (typeof window !== 'undefined') window.scrollTo = vi.fn();

// jsdom doesn't implement IntersectionObserver
(globalThis as any).IntersectionObserver = class IntersectionObserver {
  constructor(private cb: IntersectionObserverCallback) {}
  observe() {}
  unobserve() {}
  disconnect() {}
};

// jsdom doesn't implement ResizeObserver
(globalThis as any).ResizeObserver = class ResizeObserver {
  constructor(private cb: ResizeObserverCallback) {}
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Suppress known harmless warnings
const originalError = console.error.bind(console.error);
console.error = (...args: any[]) => {
  const msg = String(args[0] ?? '');
  if (
    msg.includes('Warning: ReactDOM.render') ||
    msg.includes('act(') ||
    msg.includes('not wrapped in act') ||
    msg.includes('motion')
  ) return;
  originalError(...args);
};
