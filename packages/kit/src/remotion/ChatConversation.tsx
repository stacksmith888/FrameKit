import {
  ChatConversationView,
  type ChatConversationViewProps,
} from "../views/ChatConversationView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionChatConversationProps = ChatConversationViewProps & RemotionTimingProps;

/**
 * ChatConversation for Remotion. A chat where the assistant's replies stream in word by word.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <ChatConversation messages={[{ role: "user", text: "Which plan grew fastest?" }, { role: "assistant", text: "Team, up 38%." }]} durationInFrames={210} />
 */
export function ChatConversation({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionChatConversationProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <ChatConversationView progress={progress} {...props} />;
}
