import { describe, expect, it } from "vitest";
import {
  OVERVIEW_FULL_UNTIL_ZOOM,
  OVERVIEW_GONE_AT_ZOOM,
  overviewOpacity,
} from "./overviewOpacity";

describe("overviewOpacity", () => {
  it("penuh saat zoom jauh", () => {
    expect(overviewOpacity(5)).toBe(1);
    expect(overviewOpacity(OVERVIEW_FULL_UNTIL_ZOOM)).toBe(1);
  });

  it("hilang saat zoom dekat", () => {
    expect(overviewOpacity(OVERVIEW_GONE_AT_ZOOM)).toBe(0);
    expect(overviewOpacity(18)).toBe(0);
  });

  it("memudar linear di antara dua batas", () => {
    expect(overviewOpacity(14)).toBeCloseTo(0.5);
    expect(overviewOpacity(13.5)).toBeCloseTo(0.75);
    expect(overviewOpacity(14.5)).toBeCloseTo(0.25);
  });

  it("selalu menurun terhadap zoom dan tetap di rentang 0..1", () => {
    let prev = 1;
    for (let z = 0; z <= 20; z += 0.25) {
      const o = overviewOpacity(z);
      expect(o).toBeGreaterThanOrEqual(0);
      expect(o).toBeLessThanOrEqual(1);
      expect(o).toBeLessThanOrEqual(prev);
      prev = o;
    }
  });
});
