let _initialized = false;
let _current: 'phone' | 'tablet' | 'desktop' | null = null;
let _eventName = 'viewport:breakpoint';
let _resizeHandler: (() => void) | null = null;
let _throttleId: number | null = null;


const DEFAULTS = Object.freeze({
  breakpoints: { phone: 374, tablet: 1023, desktop: 1439 } as const,
  throttleMs: 100,
  eventName: 'viewport:breakpoint'
});


export type Breakpoints = typeof DEFAULTS.breakpoints;
export type BreakpointName = 'phone' | 'tablet' | 'desktop';


function computeBreakpoint(width: number, bp: Breakpoints): BreakpointName {
  if (width <= bp.phone) return 'phone';
  if (width <= bp.tablet) return 'tablet';
  return 'desktop';
}


function emit(eventName: string, detail: any) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(eventName, { detail }));
}


export interface InitOptions {
  breakpoints?: Partial<Breakpoints>;
  throttleMs?: number;
  eventName?: string;
}


export function init(opts: InitOptions = {}) {
  if (_initialized) return;
  if (typeof window === 'undefined') {
    _initialized = true;
    return;
  }

  const bp: Breakpoints = { ...DEFAULTS.breakpoints, ...(opts.breakpoints || {}) } as Breakpoints;
  const throttleMs = opts.throttleMs ?? DEFAULTS.throttleMs;
  _eventName = opts.eventName ?? DEFAULTS.eventName;

  const evaluate = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const next = computeBreakpoint(width, bp);
    if (next !== _current) {
      const prev = _current;
      _current = next;
      emit(_eventName, { prev, next, width, height });
    }
  };

  _resizeHandler = () => {
    if (_throttleId != null) return;
    _throttleId = window.setTimeout(() => {
      _throttleId = null;
      evaluate();
    }, throttleMs);
  };

  evaluate();
  window.addEventListener('resize', _resizeHandler, { passive: true });
  window.addEventListener('orientationchange', _resizeHandler, { passive: true });

  _initialized = true;
}


export function destroy() {
  if (!_initialized) return;
  if (typeof window !== 'undefined' && _resizeHandler) {
    window.removeEventListener('resize', _resizeHandler);
    window.removeEventListener('orientationchange', _resizeHandler);
  }
  if (_throttleId != null && typeof window !== 'undefined') {
    window.clearTimeout(_throttleId);
  }
  _resizeHandler = null;
  _throttleId = null;
  _initialized = false;
  _current = null;
}


export function getCurrent(): BreakpointName {
  return _current ?? 'desktop';
}


export function getSize() {
  if (typeof window === 'undefined') return { width: 0, height: 0 };
  return { width: window.innerWidth, height: window.innerHeight };
}
