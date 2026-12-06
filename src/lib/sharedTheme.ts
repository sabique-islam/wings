import { clampSurfaceShift } from "@/lib/themeSurfaceShift";

export type AccountThemeChoice = "light" | "dark" | "system";

export type AccountTheme = {
  theme: AccountThemeChoice;
  accentColor: string;
  darkSurfaceShift: number;
  lightSurfaceShift: number;
};

/** Visitors who are not signed in get the absolute-black share canvas. */
export function sharedThemeMode(signedIn: boolean): "visitor-black" | "account" {
  return signedIn ? "account" : "visitor-black";
}

export function shouldHoldSharedVisitorTheme(
  root: Pick<HTMLElement, "dataset"> = document.documentElement,
): boolean {
  return root.dataset.sharedTheme === "black";
}

export function parseAccountTheme(row: {
  theme?: string | null;
  accent_color?: string | null;
  dark_surface_shift?: number | null;
  light_surface_shift?: number | null;
} | null): AccountTheme | null {
  if (!row) return null;
  const theme: AccountThemeChoice =
    row.theme === "light" || row.theme === "dark" || row.theme === "system" ? row.theme : "system";
  return {
    theme,
    accentColor: typeof row.accent_color === "string" ? row.accent_color : "",
    darkSurfaceShift: clampSurfaceShift(Number(row.dark_surface_shift ?? 0)),
    lightSurfaceShift: clampSurfaceShift(Number(row.light_surface_shift ?? 0)),
  };
}

/** Apply account fields. Surface shifts go last so they are not overwritten by setTheme. */
export function applyAccountTheme(
  api: {
    setTheme: (theme: AccountThemeChoice) => void;
    setAccentColor: (color: string) => void;
    setDarkSurfaceShift: (shift: number) => void;
    setLightSurfaceShift: (shift: number) => void;
  },
  account: AccountTheme,
): void {
  api.setTheme(account.theme);
  api.setAccentColor(account.accentColor);
  api.setDarkSurfaceShift(account.darkSurfaceShift);
  api.setLightSurfaceShift(account.lightSurfaceShift);
}

/** Force the public share canvas to absolute black. Returns a restore function. */
export function applyAbsoluteBlack(root: HTMLElement): () => void {
  const previousTheme = root.getAttribute("data-theme");
  root.dataset.sharedTheme = "black";
  root.setAttribute("data-theme", "dark");
  return () => {
    delete root.dataset.sharedTheme;
    if (previousTheme) root.setAttribute("data-theme", previousTheme);
    else root.removeAttribute("data-theme");
  };
}

export function clearSharedVisitorTheme(root: HTMLElement): void {
  delete root.dataset.sharedTheme;
}
