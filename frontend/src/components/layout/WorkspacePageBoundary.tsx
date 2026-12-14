import { Component, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { downloadBlob } from "../../lib/download";

interface Props {
  children: ReactNode;
  exportBackup: () => string;
}

export class WorkspacePageBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="workspace-page space-y-4" role="alert">
        <h1 className="text-2xl font-semibold">This page couldn’t open.</h1>
        <p>Your current resume is still available. Save a backup before refreshing.</p>
        <div className="flex flex-wrap gap-3">
          <button className="btn-primary px-5 py-3" onClick={() => this.setState({ failed: false })}>
            Try again
          </button>
          <button className="btn-secondary px-5 py-3" onClick={() => downloadBlob(
            new Blob([this.props.exportBackup()], { type: "application/json" }),
            "matchmyrole-backup.json",
          )}>
            Download backup
          </button>
          <Link className="btn-secondary px-5 py-3" to="/dashboard">Return to Desk</Link>
        </div>
      </section>
    );
  }
}
