export type BreakpointName = 'phone' | 'tablet' | 'desktop';

export interface Breakpoints {
  phone: number;  // max-width (ej: 374)
  tablet: number; // max-width (ej: 1023)
  desktop: number; // max-width (ej: 1439) ← solo umbral de referencia
}

export interface InitOptions {
  breakpoints?: Partial<Breakpoints>;
  throttleMs?: number;     // default 100
  eventName?: string;      // default 'viewport:breakpoint'
}

export interface BreakpointChangeDetail {
  prev: BreakpointName | null;
  next: BreakpointName;
  width: number;
  height: number;
}

export function init(options?: InitOptions): void;
export function destroy(): void;
export function getCurrent(): BreakpointName;
export function getSize(): { width: number; height: number };
