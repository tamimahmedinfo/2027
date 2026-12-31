import { Component, ErrorInfo, ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    let readable = 'Something went wrong while loading this universe.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; path?: string };
      if (parsed && parsed.error) {
        if (parsed.error.toLowerCase().includes('quota')) {
          readable = 'Daily cloud database quota has been reached. Please try again tomorrow.';
        } else if (parsed.error.toLowerCase().includes('permission')) {
          readable = 'You do not have permission to perform that cloud action.';
        } else {
          readable = parsed.error;
        }
      }
    } catch {
      if (error.message) readable = error.message;
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#050510] text-[#fff8f4] flex items-center justify-center p-6">
          <div className="glass-panel max-w-md w-full rounded-3xl p-8 text-center space-y-5">
            <h1 className="font-display text-3xl text-[#f6dca6]">A Quiet Pause</h1>
            <p className="text-sm text-[#e3d7df] leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="glass-btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.1em] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reload Universe</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
