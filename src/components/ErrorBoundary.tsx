import React, { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('FME Application Error:', error, errorInfo);
  }

  handleResetAndReload = () => {
    try {
      sessionStorage.clear();
    } catch {
      // ignore storage errors
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-slate-950 text-white flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900 border-2 border-yellow-400 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 mx-auto rounded-full bg-yellow-400/20 border border-yellow-400 flex items-center justify-center text-2xl">
              ⚠️
            </div>
            <h1 className="text-lg font-black text-yellow-300">
              FRESH MONEY EARN (FME)
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              पेज लोड करते समय एक अस्थायी तकनीकी समस्या आई है। कृपया नीचे दिए गए बटन पर क्लिक करके पेज रीलोड करें।
            </p>
            {this.state.errorMessage && (
              <div className="text-[10px] font-mono bg-slate-950 text-rose-300 p-2 rounded-lg border border-slate-800 break-words">
                {this.state.errorMessage}
              </div>
            )}
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="w-full py-2.5 px-4 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs cursor-pointer transition-all active:scale-95"
            >
              🔄 पेज रीलोड करें (Reload App)
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
