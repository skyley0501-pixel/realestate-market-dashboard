import { describe, expect, it } from "vitest";
import { ApiError } from "@google/genai";
import { z } from "zod";
import {
  ClaudeLlmClient,
  GeminiLlmClient,
  LlmQuotaExceededError,
  OpenAiLlmClient,
  translateGeminiError,
  type LlmClient,
} from "./llm-client";

describe("GeminiLlmClient", () => {
  it("モデル名にproを含む場合はコンストラクタで拒否する（有料枠への誤切り替え防止）", () => {
    expect(() => new GeminiLlmClient("dummy-key", "gemini-3.5-pro")).toThrow(/有料枠/);
  });

  it("無料枠のFlashモデル名は許可する", () => {
    expect(() => new GeminiLlmClient("dummy-key", "gemini-3.5-flash")).not.toThrow();
  });
});

describe("translateGeminiError", () => {
  it("HTTP 429（無料枠の上限超過）はLlmQuotaExceededErrorに変換する", () => {
    const error = new ApiError({ message: "RESOURCE_EXHAUSTED", status: 429 });
    expect(translateGeminiError(error)).toBeInstanceOf(LlmQuotaExceededError);
  });

  it("429以外のエラーは変換せずそのまま返す", () => {
    const serverError = new ApiError({ message: "INTERNAL", status: 500 });
    const plainError = new Error("network");
    expect(translateGeminiError(serverError)).toBe(serverError);
    expect(translateGeminiError(plainError)).toBe(plainError);
  });
});

describe("OpenAiLlmClient (差し替え候補のスタブ)", () => {
  const client: LlmClient = new OpenAiLlmClient();

  it("completeStructuredは未実装であることを伝えるエラーを投げる", () => {
    expect(() => client.completeStructured("prompt", z.object({}))).toThrow(/未実装/);
  });

  it("streamChatは未実装であることを伝えるエラーを投げる", () => {
    expect(() => client.streamChat([])).toThrow(/未実装/);
  });
});

describe("ClaudeLlmClient (差し替え候補のスタブ)", () => {
  const client: LlmClient = new ClaudeLlmClient();

  it("completeStructuredは未実装であることを伝えるエラーを投げる", () => {
    expect(() => client.completeStructured("prompt", z.object({}))).toThrow(/未実装/);
  });

  it("streamChatは未実装であることを伝えるエラーを投げる", () => {
    expect(() => client.streamChat([])).toThrow(/未実装/);
  });
});
