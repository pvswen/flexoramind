/**
 * MapTest — página de diagnóstico do mapa nativo.
 * Renderiza APENAS o mapa, sem nenhum outro elemento da UI,
 * para isolar se o problema é no mapa em si ou na cadeia de composição.
 *
 * Acesse pela aba "passos" quando MAP_TEST_MODE=true no .env,
 * ou ative o botão "Modo Teste" dentro da página.
 */

import React from 'react';
import { Capacitor } from '@capacitor/core';
import { GoogleMap } from '@capacitor/google-maps';

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string;
const MAP_ID  = 'zenfit-map-test';
const DEFAULT_CENTER = { lat: -23.5505, lng: -46.6333 };

// Force every ancestor to transparent so the native Android View shows through
function forceBgTransparent(el: HTMLElement): Array<{ el: HTMLElement; bg: string }> {
  const saved: Array<{ el: HTMLElement; bg: string }> = [];

  const roots = ['html', 'body', '#root', '#bg-layer', 'main'];
  roots.forEach((sel) => {
    const node = document.querySelector<HTMLElement>(sel);
    if (node) {
      saved.push({ el: node, bg: node.style.background });
      node.style.setProperty('background', 'transparent', 'important');
      node.style.setProperty('background-color', 'transparent', 'important');
    }
  });

  // Walk up from map container
  let node: HTMLElement | null = el.parentElement;
  while (node) {
    if (!saved.find((s) => s.el === node)) {
      saved.push({ el: node, bg: node.style.background });
      node.style.setProperty('background', 'transparent', 'important');
      node.style.setProperty('background-color', 'transparent', 'important');
    }
    node = node.parentElement;
  }

  return saved;
}

function restoreBg(saved: Array<{ el: HTMLElement; bg: string }>) {
  saved.forEach(({ el, bg }) => { el.style.background = bg; });
}

export function MapTest() {
  const isAndroid = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';

  const slotRef  = React.useRef<HTMLElement | null>(null);
  const mapRef   = React.useRef<GoogleMap | null>(null);
  const savedBg  = React.useRef<Array<{ el: HTMLElement; bg: string }>>([]);

  const [status, setStatus]   = React.useState('Aguardando slot...');
  const [error,  setError]    = React.useState<string | null>(null);
  const [ready,  setReady]    = React.useState(false);

  // Attach / detach map when slot element mounts
  const setSlot = React.useCallback((el: HTMLElement | null) => {
    slotRef.current = el;
    if (!el || !isAndroid) return;

    setStatus('Inicializando mapa...');
    setError(null);

    // Force transparency immediately before create
    restoreBg(savedBg.current);
    savedBg.current = forceBgTransparent(el);

    void (async () => {
      try {
        if (mapRef.current) {
          await mapRef.current.destroy().catch(() => undefined);
          mapRef.current = null;
        }

        const map = await GoogleMap.create({
          id: MAP_ID,
          element: el,
          apiKey: API_KEY,
          forceCreate: true,
          config: {
            center: DEFAULT_CENTER,
            zoom: 16,
          },
        });

        mapRef.current = map;

        // Re-apply transparency after create (SDK may paint over the window)
        restoreBg(savedBg.current);
        savedBg.current = forceBgTransparent(el);

        // Sync bounds immediately and in a burst
        map.handleScrollEvent();
        [50, 150, 350, 700, 1400, 2500].forEach((delay) =>
          setTimeout(() => map.handleScrollEvent(), delay),
        );

        await map.enableCurrentLocation(true).catch(() => undefined);
        setReady(true);
        setStatus('✅ Mapa pronto');
      } catch (err: any) {
        setError(String(err?.message ?? err));
        setStatus('❌ Erro ao inicializar');
      }
    })();

    return () => {
      mapRef.current?.destroy().catch(() => undefined);
      mapRef.current = null;
      restoreBg(savedBg.current);
      savedBg.current = [];
    };
  }, [isAndroid]);

  React.useEffect(() => {
    return () => {
      mapRef.current?.destroy().catch(() => undefined);
      mapRef.current = null;
      restoreBg(savedBg.current);
      savedBg.current = [];
    };
  }, []);

  // Web fallback
  if (!isAndroid) {
    return (
      <div style={{
        position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: '#0f172a', color: '#94a3b8', fontFamily: 'monospace',
        padding: 24, gap: 12,
      }}>
        <div style={{ fontSize: 48 }}>🗺️</div>
        <div style={{ fontSize: 14, color: '#38bdf8', fontWeight: 700 }}>MapTest — Modo Web</div>
        <div style={{ fontSize: 12, textAlign: 'center', maxWidth: 300, lineHeight: 1.6 }}>
          Esta página só exibe o mapa nativo no Android. No navegador ela serve apenas como placeholder.
        </div>
      </div>
    );
  }

  return (
    /**
     * Layout: tela cheia, sem padding, sem background.
     * O mapa ocupa 100% abaixo do HUD de status (40px).
     */
    <div style={{
      position: 'fixed',
      inset: 0,
      display: 'flex',
      flexDirection: 'column',
      background: 'transparent',
      zIndex: 1,
    }}>

      {/* ── HUD de status (não interfere na área do mapa) ── */}
      <div style={{
        height: 48,
        background: 'rgba(0,0,0,0.72)',
        color: '#f1f5f9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        fontSize: 12,
        fontFamily: 'monospace',
        flexShrink: 0,
        zIndex: 10,
      }}>
        <span style={{ color: ready ? '#4ade80' : error ? '#f87171' : '#fbbf24' }}>
          {status}
        </span>
        <span style={{ color: '#64748b' }}>MapTest v1</span>
      </div>

      {/* ── Área do mapa: 100% restante, totalmente transparente ── */}
      <div style={{
        flex: 1,
        position: 'relative',
        background: 'transparent',
      }}>
        {/* O elemento que o SDK usará como âncora de posicionamento */}
        <capacitor-google-map
          ref={setSlot as any}
          style={{
            display: 'block',
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            background: 'transparent',
          }}
        />

        {/* Erro sobreposto */}
        {error && (
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0,0,0,0.65)',
            padding: 24,
            gap: 12,
            zIndex: 5,
          }}>
            <div style={{ color: '#f87171', fontFamily: 'monospace', fontSize: 12, textAlign: 'center' }}>
              {error}
            </div>
            <button
              onClick={() => {
                if (slotRef.current) setSlot(slotRef.current);
              }}
              style={{
                padding: '8px 20px',
                borderRadius: 8,
                background: '#2563eb',
                color: '#fff',
                border: 'none',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              Tentar novamente
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
