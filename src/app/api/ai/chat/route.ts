import { conversationContainer } from "@/features/conversation/infrastructure/container";
import { LlmQuotaExceededError } from "@/features/conversation/infrastructure/llm-client";
import { badRequest, handleRouteError, rateLimitExceeded } from "@/shared/infrastructure/http/handle-route-error";
import { createRequestId } from "@/shared/infrastructure/http/request-id";
import { DeadlineExceededError, withDeadline } from "@/shared/infrastructure/async/with-deadline";
import { checkAiRateLimit, getClientIp } from "@/shared/infrastructure/rate-limit/ai-rate-limiter";
import { type NextRequest } from "next/server";
import { z } from "zod";

const SendChatMessageRequestSchema = z.object({
  sessionId: z.string().nullable().optional(),
  message: z.string().trim().min(1).max(1000),
});

// Gemini無料枠は混雑時に応答まで数分かかることがあり、関数の実行時間上限で無言のまま切断されていた。
// 上限（maxDuration）より手前で打ち切り、利用者へ明示的なエラーを返す
export const maxDuration = 180;
const STREAM_DEADLINE_MS = 120_000;

// 利用者が次に取るべき行動（待つ・時間をおく・明日試す）が異なるため、失敗の種類ごとに案内を出し分ける
function describeStreamError(error: unknown): { code: string; message: string } {
  if (error instanceof LlmQuotaExceededError) {
    return {
      code: "CHAT_QUOTA_EXCEEDED",
      message: "本日のAI利用回数の上限に達しました。明日以降に再度お試しください。",
    };
  }
  if (error instanceof DeadlineExceededError) {
    return {
      code: "CHAT_STREAM_TIMEOUT",
      message:
        "AIの応答に時間がかかりすぎたため中断しました。混雑している可能性があります。少し時間をおいて再度お試しください。",
    };
  }
  return { code: "CHAT_STREAM_FAILED", message: "回答の生成に失敗しました。しばらくしてから再度お試しください。" };
}

function sseEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

export async function POST(req: NextRequest) {
  const requestId = createRequestId();

  const rateLimit = await checkAiRateLimit(getClientIp(req));
  if (!rateLimit.success) {
    return rateLimitExceeded(requestId);
  }

  const parsed = SendChatMessageRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return badRequest(parsed.error, requestId);
  }

  const useCase = conversationContainer.getSendChatMessageUseCase();
  const result = await useCase.execute({
    sessionId: parsed.data.sessionId ?? null,
    message: parsed.data.message,
  });

  return result.match(
    (output) => {
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          controller.enqueue(encoder.encode(sseEvent("session", { sessionId: output.sessionId })));
          try {
            for await (const token of withDeadline(output.stream, STREAM_DEADLINE_MS)) {
              controller.enqueue(encoder.encode(sseEvent("token", { token })));
            }
            controller.enqueue(encoder.encode(sseEvent("done", {})));
          } catch (error) {
            // SDK・内部構成の情報が利用者へ漏れないよう、詳細はrequestId付きでサーバーログにのみ残す
            const { code, message } = describeStreamError(error);
            console.error(JSON.stringify({ requestId, code, message: String(error) }));
            controller.enqueue(encoder.encode(sseEvent("error", { message, requestId })));
          } finally {
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    },
    (error) => handleRouteError(error, requestId),
  );
}
