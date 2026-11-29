import { useEffect, useId, useState } from "react";
import type { ChangeEvent } from "react";
import {
  THEMES,
  applyTheme,
  initialTheme,
  isThemeId,
  saveTheme,
} from "../theme/themes";
import type { ThemeId } from "../theme/themes";
import styles from "./ThemeSelector.module.css";

// A native select, so keyboard use and screen reader announcements work without extra code.
export default function ThemeSelector() {
  const selectId = useId();
  const [theme, setTheme] = useState<ThemeId>(initialTheme);

  useEffect(() => applyTheme(theme), [theme]);

  function choose(event: ChangeEvent<HTMLSelectElement>) {
    const chosen = event.target.value;
    if (!isThemeId(chosen)) return;
    setTheme(chosen);
    // Only a deliberate choice is saved, so until then the site keeps following the OS.
    saveTheme(chosen);
  }

  return (
    <div className={styles.selector}>
      <label htmlFor={selectId}>Theme</label>
      <select id={selectId} value={theme} onChange={choose}>
        {THEMES.map(({ id, label }) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
