import { describe, it, expect } from "vitest";
import { signal } from "../src";

describe("Signal", () => {
  it("should store initial value", () => {
    const s = signal(10);

    expect(s.get()).toBe(10);
  });

  it("should update value", () => {
    const s = signal(0);

    s.set(5);

    expect(s.get()).toBe(5);
  });

  it("should notify listeners", () => {
    const s = signal(0);

    let value = -1;

    s.listen((v) => {
      value = v;
    });

    s.set(42);

    expect(value).toBe(42);
  });

  it("should not notify if value is same", () => {
    const s = signal(1);

    let calls = 0;

    s.listen(() => {
      calls++;
    });

    s.set(1);

    expect(calls).toBe(0);
  });
});
