import OpenAI from "openai";
import { z } from "zod";

import { getEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";
import type { AssistantSearchResult, LLMClient } from "@/lib/llm/types";

let cachedOpenAi: OpenAI | null = null;

function getOpenAi() {
  if (cachedOpenAi) {
    return cachedOpenAi;
  }

  const env = getEnv();
  cachedOpenAi = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  return cachedOpenAi;
}

const structuredResultSchema = z.object({
  summary: z.string(),
  places: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      address: z.string().optional(),
      link: z.string().url().optional(),
      latitude: z.number().optional(),
      longitude: z.number().optional(),
    }),
  ),
  links: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      url: z.string().url(),
      snippet: z.string().optional(),
    }),
  ),
});

export class OpenAiClient implements LLMClient {
  provider = "openai" as const;

  async chat(input: {
    model: string;
    messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
    timeoutMs?: number;
  }) {
    const openai = getOpenAi();
    try {
      const response = await openai.responses.create(
        {
          model: input.model,
          input: input.messages.map((message) => ({
            role: message.role,
            content: [{ type: "input_text", text: message.content }],
          })),
        },
        {
          timeout: input.timeoutMs ?? 18_000,
          maxRetries: 1,
        },
      );

      return {
        text: response.output_text,
        requestId: response.id,
      };
    } catch (error) {
      throw new AppError("LLM provider request failed.", {
        code: "PROVIDER_ERROR",
        status: 502,
        details: { provider: this.provider, model: input.model, error: String(error) },
      });
    }
  }

  async structuredSearch(input: {
    model: string;
    message: string;
    timeoutMs?: number;
  }): Promise<{ result: AssistantSearchResult; requestId?: string }> {
    const systemPrompt =
      "You are a planning assistant for couples/friends. Return concise recommendations.";
    const openai = getOpenAi();

    try {
      const completion = await openai.chat.completions.create(
        {
          model: input.model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: input.message },
          ],
          response_format: { type: "json_object" },
          temperature: 0.2,
        },
        {
          timeout: input.timeoutMs ?? 18_000,
          maxRetries: 1,
        },
      );

      const raw = completion.choices[0]?.message.content;
      if (!raw) {
        throw new AppError("Assistant returned no structured result.", {
          code: "PROVIDER_ERROR",
          status: 502,
          details: { provider: this.provider, model: input.model },
        });
      }

      const parsed = structuredResultSchema.parse(JSON.parse(raw));

      return {
        result: parsed,
        requestId: completion.id,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError("Structured assistant request failed.", {
        code: "PROVIDER_ERROR",
        status: 502,
        details: { provider: this.provider, model: input.model, error: String(error) },
      });
    }
  }
}
