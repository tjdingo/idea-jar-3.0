import { getEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { OpenAiClient } from "@/lib/llm/openai-client";
import type { LLMClient, LLMProviderName } from "@/lib/llm/types";

const providers: Record<LLMProviderName, LLMClient> = {
  openai: new OpenAiClient(),
};

export function getProvider(name: string | null | undefined): LLMClient {
  const env = getEnv();
  const providerName = (name ?? env.DEFAULT_LLM_PROVIDER) as LLMProviderName;
  const provider = providers[providerName];

  if (!provider) {
    throw new AppError(`Unsupported LLM provider: ${providerName}`, {
      code: "BAD_REQUEST",
      status: 400,
      details: { providerName },
    });
  }

  return provider;
}
