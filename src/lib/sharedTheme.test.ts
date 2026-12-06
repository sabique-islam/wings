import { afterEach, describe, expect, it } from "vitest";
import {
  applyAbsoluteBlack,
  applyAccountTheme,
  clearSharedVisitorTheme,
  parseAccountTheme,
  sharedThemeMode,
  shouldHoldSharedVisitorTheme,
} from "./sharedTheme";

afterEach(() => {
  delete document.documentElement.dataset.sharedTheme;
  document.documentElement.removeAttribute("data-theme");
});

describe("sharedThemeMode", () => {
  it("uses absolute black for visitors and the account theme for signed-in readers", () => {
    expect(sharedThemeMode(false)).toBe("visitor-black");
    expect(sharedThemeMode(true)).toBe("account");
  });
});

describe("parseAccountTheme", () => {
  it("keeps a saved theme, accent, and surface shifts", () => {
    expect(
      parseAccountTheme({
        theme: "light",
        accent_color: "#336699",
        dark_surface_shift: -4,
        light_surface_shift: 3,
      }),
    ).toEqual({
      theme: "light",
      accentColor: "#336699",
      darkSurfaceShift: -4,
      lightSurfaceShift: 3,
    });
  });

  it("falls back when the stored theme is unknown", () => {
    expect(parseAccountTheme({ theme: "neon", accent_color: null, dark_surface_shift: 99, light_surface_shift: null })).toEqual({
      theme: "system",
      accentColor: "",
      darkSurfaceShift: 20,
      lightSurfaceShift: 0,
    });
    expect(parseAccountTheme(null)).toBeNull();
  });
});

describe("applyAccountTheme", () => {
  it("applies surface shifts after the theme so they stick", () => {
    const order: string[] = [];
    applyAccountTheme(
      {
        setTheme: () => order.push("theme"),
        setAccentColor: () => order.push("accent"),
        setDarkSurfaceShift: () => order.push("dark"),
        setLightSurfaceShift: () => order.push("light"),
      },
      { theme: "dark", accentColor: "", darkSurfaceShift: -7, lightSurfaceShift: 0 },
    );
    expect(order).toEqual(["theme", "accent", "dark", "light"]);
  });
});

describe("absolute black share canvas", () => {
  it("holds the visitor theme and restores the previous one", () => {
    document.documentElement.setAttribute("data-theme", "light");
    const restore = applyAbsoluteBlack(document.documentElement);
    expect(shouldHoldSharedVisitorTheme()).toBe(true);
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    restore();
    expect(shouldHoldSharedVisitorTheme()).toBe(false);
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  });

  it("clears the visitor flag so a signed-in theme can apply", () => {
    applyAbsoluteBlack(document.documentElement);
    clearSharedVisitorTheme(document.documentElement);
    expect(shouldHoldSharedVisitorTheme()).toBe(false);
  });
});
