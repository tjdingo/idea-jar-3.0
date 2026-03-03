export type LLMProviderName = "openai";

export type NormalizedPlace = {
  id: string;
  name: string;
  address?: string;
  link?: string;
  latitude?: number;
  longitude?: number;
};

export type NormalizedLink = {
  id: string;
  title: string;
  url: string;
  snippet?: string;
};

export type AssistantSearchResult = {
  summary: string;
  places: NormalizedPlace[];
  links: NormalizedLink[];
};

export interface LLMClient {
  provider: LLMProviderName;
  chat(input: {
    model: string;
    messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
    timeoutMs?: number;
  }): Promise<{
    text: string;
    requestId?: string;
  }>;
  structuredSearch(input: {
    model: string;
    message: string;
    timeoutMs?: number;
  }): Promise<{
    result: AssistantSearchResult;
    requestId?: string;
  }>;
}
