"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

export class SceneErrorBoundary extends Component<{ children: ReactNode; onError(error: Error): void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Anatomical scene failed", error, info.componentStack);
    this.props.onError(error);
  }
  render() { return this.state.failed ? null : this.props.children; }
}
