import React from "react";
import { WorkspaceLink } from "./WorkspaceLink";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, FileText, BarChart3, PenTool } from "lucide-react";
import {
  useInteractionContext,
  HoveredElement,
} from "../../contexts/InteractionContext";

const NavItem = ({
  icon: Icon,
  label,
  path,
  interactionKey,
}: {
  icon: React.ElementType;
  label: string;
  path: string;
  interactionKey: HoveredElement;
}) => {
  const location = useLocation();
  const { setHoveredElement } = useInteractionContext();
  const active =
    location.pathname === path ||
    (path === "/dashboard" && location.pathname === "/");

  return (
    <WorkspaceLink
      to={path}
      aria-current={active ? "page" : undefined}
      className="workspace-nav-link"
      onMouseEnter={() => setHoveredElement(interactionKey)}
      onMouseLeave={() => setHoveredElement(null)}
    >
      <Icon size={17} strokeWidth={1.5} aria-hidden="true" />
      {label}
    </WorkspaceLink>
  );
};

export const Sidebar = () => {
  return (
    <aside className="sidebar shrink-0">
      <Link to="/dashboard" className="workspace-wordmark"><img src="/app-icon.svg?v=4" alt="" width="24" height="24" />MatchMyRole</Link>
      <nav aria-label="Workspace">
        <NavItem
          icon={LayoutDashboard}
          label="Dashboard"
          path="/dashboard"
          interactionKey="dashboard"
        />
        <NavItem
          icon={FileText}
          label="Resume Builder"
          path="/builder"
          interactionKey="builder"
        />
        <NavItem
          icon={BarChart3}
          label="Skills Analysis"
          path="/skills"
          interactionKey="skills"
        />
        <NavItem
          icon={PenTool}
          label="Cover Letter"
          path="/cover"
          interactionKey={null}
        />
      </nav>

      <div className="flex-1" />
    </aside>
  );
};
