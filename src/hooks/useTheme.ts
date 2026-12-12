import { useEffect } from "react";
import type { Theme } from "../lib/types";
import { useStored } from "./useStored";

export function useTheme() {
  const [theme, setTheme] = useStored<Theme>("omniconvert.theme.v2", "system");

  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const resolved = theme === "system" ? (query.matches ? "dark" : "light") : theme;
      document.documentElement.setAttribute("data-theme", resolved);
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [theme]);

  return { theme, setTheme };
}
