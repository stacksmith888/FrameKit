"use client";

import {
  ChatConversationView,
  type ChatConversationViewProps,
} from "../views/ChatConversationView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebChatConversationProps = ChatConversationViewProps & WebTimingProps;

/**
 * ChatConversation for the web. A chat where the assistant's replies stream in word by word.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 7000).
 *
 * @example
 * <ChatConversation messages={[{ role: "user", text: "Which plan grew fastest?" }, { role: "assistant", text: "Team, up 38%." }]} />
 */
export function ChatConversation({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebChatConversationProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    7000,
  );
  return <ChatConversationView ref={ref} progress={progress} {...props} />;
}
