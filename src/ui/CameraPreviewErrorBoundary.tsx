import type { ErrorInfo, ReactNode } from 'react';
import { Component } from 'react';

type FallbackRender = (retry: () => void) => ReactNode;

type Props = {
  children: ReactNode;
  fallback: ReactNode | FallbackRender;
  onError?: (error: Error, info: ErrorInfo) => void;
};

type State = {
  hasError: boolean;
};

/**
 * Catches render/lifecycle errors from Vision Camera preview trees so a native
 * module failure does not take down the whole screen.
 */
export class CameraPreviewErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.onError?.(error, info);
  }

  retry = (): void => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      const { fallback } = this.props;
      return typeof fallback === 'function' ? fallback(this.retry) : fallback;
    }
    return this.props.children;
  }
}
