import { describe, it, expect } from "vitest";
import { batch, signal } from "../src";

describe("batch", () => {
  it("should call shared listener only once", () => {
    const a = signal(0);
    const b = signal(0);

    let calls = 0;

    const listener = () => {
      calls++;
    };

    a.listen(listener);
    b.listen(listener);

    batch(() => {
      a.set(1);
      b.set(1);
    });

    expect(calls).toBe(1);
  });

  it("should NOT batch without batch()", () => {
    const a = signal(0);
    const b = signal(0);

    let calls = 0;

    const listener = () => {
      calls++;
    };

    a.listen(listener);
    b.listen(listener);

    a.set(1);
    b.set(1);

    expect(calls).toBe(2);
  });
});
