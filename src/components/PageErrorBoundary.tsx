import React, { Component, ErrorInfo, ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  pageName?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class PageErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false, error: null };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[PageErrorBoundary] ${this.props.pageName ?? 'page'} crashed:`, error, info);
  }

  private reset = () => this.setState({ hasError: false, error: null });

  public render() {
    if (!this.state.hasError) return this.props.children;

    const isChunkError = this.state.error?.message?.includes('Failed to fetch dynamically imported module');

    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 gap-4 text-center">
        <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 text-2xl">⚠️</div>
        <h2 className="text-lg font-black text-dk dark:text-white">
          {isChunkError ? 'Nova versão disponível' : 'Erro ao carregar esta página'}
        </h2>
        <p className="text-sm text-gr dark:text-white/60 max-w-xs leading-relaxed">
          {isChunkError
            ? 'Recarregue o app para usar a versão mais recente.'
            : 'Ocorreu um problema inesperado. Tente novamente ou volte ao início.'}
        </p>
        <button
          onClick={isChunkError ? () => window.location.reload() : this.reset}
          className="flex items-center gap-2 px-5 py-2.5 bg-gd text-white rounded-2xl font-black text-sm shadow-lg hover:opacity-90 transition-all"
        >
          <RefreshCw size={15} />
          {isChunkError ? 'Recarregar app' : 'Tentar novamente'}
        </button>
      </div>
    );
  }
}
