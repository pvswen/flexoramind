import { useEffect, useRef, type RefObject } from 'react';

/**
 * Fecha modais com o botão voltar (Android e navegador) e com Esc, prende o foco dentro do modal
 * e marca o contêiner como diálogo para leitores de tela (B12).
 *
 * Antes, o voltar trocava de tela com um modal aberto e o rascunho se perdia.
 * Os modais abertos formam uma pilha: o voltar fecha só o de cima.
 */
type Entry = { close: () => void };
const stack: Entry[] = [];
let installed = false;

function topEntry(): Entry | undefined {
  return stack[stack.length - 1];
}

function install() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  // Captura: roda antes dos outros ouvintes de "voltar" (Topbar, Sidebar, sessão de treino).
  window.addEventListener('app-back-request', (event) => {
    const entry = topEntry();
    if (!entry) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    entry.close();
  }, { capture: true });
  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const entry = topEntry();
    if (!entry) return;
    event.preventDefault();
    entry.close();
  });
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Último sobreposto de tela inteira no documento: modais abertos por portal ficam no fim do body. */
function findOverlay(): HTMLElement | null {
  const overlays = Array.from(document.querySelectorAll<HTMLElement>('.fixed.inset-0'))
    .filter((element) => element.querySelector(FOCUSABLE));
  return overlays[overlays.length - 1] || null;
}

export function useModalDismiss(open: boolean, onClose: () => void, containerRef?: RefObject<HTMLElement | null>) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    install();
    const entry: Entry = { close: () => closeRef.current() };
    stack.push(entry);
    const previous = document.activeElement as HTMLElement | null;
    let container: HTMLElement | null = null;

    const frame = window.requestAnimationFrame(() => {
      container = containerRef?.current || findOverlay();
      if (!container) return;
      if (!container.hasAttribute('role')) container.setAttribute('role', 'dialog');
      container.setAttribute('aria-modal', 'true');
      if (!container.contains(document.activeElement)) {
        const first = container.querySelector<HTMLElement>('[autofocus]') || container.querySelector<HTMLElement>(FOCUSABLE);
        first?.focus({ preventScroll: true });
      }
    });

    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !container || topEntry() !== entry) return;
      const items = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      if (event.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', trapFocus);

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('keydown', trapFocus);
      const index = stack.indexOf(entry);
      if (index >= 0) stack.splice(index, 1);
      if (previous && document.contains(previous)) previous.focus({ preventScroll: true });
    };
  }, [open, containerRef]);
}
