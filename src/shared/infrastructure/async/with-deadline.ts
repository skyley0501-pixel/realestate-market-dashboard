export class DeadlineExceededError extends Error {
  constructor(deadlineMs: number) {
    super(`処理が${deadlineMs}ms以内に完了しませんでした。`);
    this.name = "DeadlineExceededError";
  }
}

// 非同期イテレータ全体に締め切りを設ける。外部API（LLM）の応答が極端に遅いと、
// サーバーレス関数の実行時間上限で何も返さずに打ち切られるため、その前に明示的なエラーへ変換する。
export async function* withDeadline<T>(source: AsyncIterable<T>, deadlineMs: number): AsyncGenerator<T> {
  const iterator = source[Symbol.asyncIterator]();
  const deadlineAt = Date.now() + deadlineMs;

  try {
    while (true) {
      const remainingMs = deadlineAt - Date.now();
      if (remainingMs <= 0) throw new DeadlineExceededError(deadlineMs);

      let timer: ReturnType<typeof setTimeout> | undefined;
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new DeadlineExceededError(deadlineMs)), remainingMs);
      });

      try {
        const result = await Promise.race([iterator.next(), timeout]);
        if (result.done) return;
        yield result.value;
      } finally {
        clearTimeout(timer);
      }
    }
  } finally {
    // 待機中のnext()が解決しないままreturn()をawaitすると締め切り後も止まらないため、結果は待たない
    void iterator.return?.()?.catch(() => undefined);
  }
}
