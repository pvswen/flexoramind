import type { CSSProperties } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { materialStyles, tokenStyles, type AppearanceTokens } from '../theme/appearance';
import type { CustomizationState } from '../context/appState';

/** Own tokens keep the preview independent from the currently applied palette. */
export function ThemePreview({ tokens, name, mode, image = '', glassBlur = 'soft', imageOpacity = .18 }: {
  tokens: AppearanceTokens; name: string; mode: 'light' | 'dark'; image?: string; glassBlur?: CustomizationState['glassBlur']; imageOpacity?: number;
}) {
  return <section className="ui-preview ui-theme-preview" aria-label="Prévia de aparência" data-preview-mode={mode} style={{ ...tokenStyles(tokens), ...materialStyles(glassBlur) } as CSSProperties}>
    {image && <img className="ui-preview-background" src={image} alt="" style={{ opacity: Math.min(.3, Math.max(0, imageOpacity)) }} />}
    <div className="ui-preview-content">
      <p className="ui-eyebrow">Prévia · {name || 'Seu tema'} · {mode === 'dark' ? 'Escuro' : 'Claro'}</p>
      <h3>Seu espaço para estar bem</h3>
      <p>Pequenos passos. Uma rotina com mais leveza.</p>
      <div className="ui-preview-card">
        <span className="ui-preview-symbol"><Sparkles size={20} aria-hidden="true" /></span>
        <div><strong>Um momento para você</strong><p>Reserve alguns minutos para cuidar de si.</p></div>
        <span className="ui-preview-progress" aria-hidden="true"><span /></span>
        <span className="ui-button ui-button--primary"><Check size={16} aria-hidden="true" />Exemplo de ação</span>
      </div>
      <small className="ui-section-meta">Prévia ilustrativa da aparência</small>
    </div>
  </section>;
}
