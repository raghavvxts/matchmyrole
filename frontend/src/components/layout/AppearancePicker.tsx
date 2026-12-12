import { SunMoon } from "lucide-react";

export function AppearancePicker() {
  return (
    <label className="appearance-picker" title="Appearance">
      <SunMoon size={19} aria-hidden="true" />
      <select aria-label="Appearance" data-appearance-picker defaultValue={document.documentElement.dataset.appearance || "system"}>
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
}
