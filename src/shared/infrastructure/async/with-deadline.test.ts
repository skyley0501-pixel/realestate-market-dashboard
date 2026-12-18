import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DeadlineExceededError, withDeadline } from "./with-deadline";

async function* delayedStream(items: [value: string, delayMs: number][]): AsyncGenerator<string> {
  for (const [value, delayMs] of items) {
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    yield value;
  }
}

async function collect(stream: AsyncIterable<string>): Promise<string[]> {
  const result: string[] = [];
  for await (const chunk of stream) result.push(chunk);
  return result;
}

describe("withDeadline", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("締め切り内に完了すれば全要素をそのまま流す", async () => {
    const promise = collect(withDeadline(delayedStream([["a", 100], ["b", 100]]), 1000));
    await vi.advanceTimersByTimeAsync(300);
    await expect(promise).resolves.toEqual(["a", "b"]);
  });

  it("最初の要素が締め切りまでに届かなければDeadlineExceededErrorを投げる", async () => {
    const promise = collect(withDeadline(delayedStream([["a", 5000]]), 1000));
    const assertion = expect(promise).rejects.toBeInstanceOf(DeadlineExceededError);
    await vi.advanceTimersByTimeAsync(1000);
    await assertion;
  });

  it("締め切りは要素ごとではなく全体に対して適用される", async () => {
    const received: string[] = [];
    const run = (async () => {
      for await (const chunk of withDeadline(delayedStream([["a", 600], ["b", 600]]), 1000)) received.push(chunk);
    })();
    const assertion = expect(run).rejects.toBeInstanceOf(DeadlineExceededError);
    await vi.advanceTimersByTimeAsync(1000);
    await assertion;
    expect(received).toEqual(["a"]);
  });
});
