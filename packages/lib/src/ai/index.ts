export * from "./client";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: Date;
};

export function summarizeConversation(messages: ChatMessage[]): string {
  return messages.map((msg) => `${msg.role}: ${msg.content}`).join("\n");
}
