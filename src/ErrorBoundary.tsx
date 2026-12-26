import { Component, type ErrorInfo, type ReactNode } from "react";

/**
 * Last line of defence: without it one bad render leaves a blank white page,
 * which on a child's tablet looks like an app that is broken for ever.
 *
 * It never offers to clear data. Progress exists on this device and nowhere else.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[polish-master] unhandled error", error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-8 text-center">
        <h1 className="text-2xl font-extrabold">Ojej, coś się zepsuło</h1>
        <button
          type="button"
          className="h-14 rounded-2xl bg-primary px-8 text-lg font-bold text-primary-foreground"
          onClick={() => window.location.assign("/")}
        >
          Spróbuj jeszcze raz
        </button>
      </main>
    );
  }
}
