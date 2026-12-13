import { Link, type LinkProps } from "react-router-dom";
import { useResumeContext } from "../../contexts/ResumeContext";

export function WorkspaceLink({ to, children, className, ...props }: LinkProps) {
  const { parsedResume, skillsData, letter } = useResumeContext();
  const unavailable =
    (to === "/builder" && !parsedResume) ||
    (to === "/skills" && !skillsData) ||
    (to === "/cover" && !letter.trim());
  if (unavailable) {
    return <button type="button" disabled className={className} title="Available when your review produces this result">{children}</button>;
  }
  return <Link to={to} className={className} {...props}>{children}</Link>;
}
