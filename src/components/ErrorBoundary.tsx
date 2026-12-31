import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('PlateCraft runtime error:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#ebf4ee] p-6 text-[#0e3829]">
          <div className="glass-panel max-w-md rounded-3xl p-8 text-center">
            <h1 className="font-display text-3xl font-semibold">
              Something went sideways
            </h1>
            <p className="mt-2 text-sm text-[#0e3829]/70">
              Your saved meal plan and recipes are still safely stored in this browser.
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="btn-emerald btn-shimmer mt-6 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
            >
              <RotateCcw className="h-4 w-4" />
              Reload PlateCraft
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
