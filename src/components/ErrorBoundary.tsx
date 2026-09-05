import React, { Component, ErrorInfo, ReactNode } from 'react';
import { recordDiagnostic } from '../services/diagnostics';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    recordDiagnostic(error);
  }

  public render() {
    if (this.state.hasError) {
      let errorMessage = "Ocorreu um erro inesperado.";
      let errorDetails = "";

      if (this.state.error) {
        const errorMsg = this.state.error.message;
        if (errorMsg.includes("Failed to fetch dynamically imported module")) {
          errorMessage = "Nova Versão Disponível";
          errorDetails = "Uma nova versão do aplicativo foi lançada. Por favor, recarregue a página para continuar usando o FlexoraMind com todas as melhorias.";
        } else {
          try {
            const parsedError = JSON.parse(errorMsg);
            if (parsedError.error && parsedError.error.includes("Missing or insufficient permissions")) {
              errorMessage = "Erro de Permissão (Firebase)";
              errorDetails = "Você não tem permissão para acessar ou modificar estes dados. Por favor, faça login novamente ou contate o suporte.";
            } else {
              errorMessage = "Erro no Banco de Dados";
              errorDetails = parsedError.error || errorMsg;
            }
          } catch (e) {
            errorDetails = errorMsg;
          }
        }
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-red-50 p-4">
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
            <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
              ⚠️
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{errorMessage}</h1>
            <p className="text-gray-600 mb-6 text-sm">{errorDetails}</p>
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl transition-colors"
            >
              Recarregar Aplicativo
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
