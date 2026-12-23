import { useLayoutEffect, useRef } from "react";
import type { ChatMessage } from "../../API/types";
import ChatMessageBubble from "./ChatMessageBubble";

type ChatMessageListProps = {
  messages: ChatMessage[]; // oldest -> newest
  currentUserId: number;
  hasMore: boolean;
  isLoadingOlder: boolean;
  onLoadOlder: () => void;
};

// list of messages (newest at the bottom)
function ChatMessageList({
  messages,
  currentUserId,
  hasMore,
  isLoadingOlder,
  onLoadOlder,
}: ChatMessageListProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const firstIdRef = useRef<number | null>(null);
  const scrollBeforeRef = useRef({ height: 0, top: 0 });

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const firstId = messages[0]?.id ?? null;
    const olderWereAdded =
      firstIdRef.current !== null &&
      firstId !== null &&
      firstId < firstIdRef.current;
    firstIdRef.current = firstId;

    if (olderWereAdded) {
      const { height, top } = scrollBeforeRef.current;
      list.scrollTop = top + (list.scrollHeight - height);
    } else {
      // first load or a new message => scroll to the newest message
      list.scrollTop = list.scrollHeight;
    }
  }, [messages]);

  // save the scroll state, then ask for the older messages
  function handleLoadOlder() {
    const list = listRef.current;
    if (list)
      scrollBeforeRef.current = {
        height: list.scrollHeight,
        top: list.scrollTop,
      };
    onLoadOlder();
  }

  return (
    <div className="ch-messages" ref={listRef}>
      {hasMore && (
        <button
          type="button"
          className="ch-load-older"
          onClick={handleLoadOlder}
          disabled={isLoadingOlder}
        >
          {isLoadingOlder ? "Loading..." : "Load older messages"}
        </button>
      )}

      <ul className="ch-message-list">
        {messages.map((message) => (
          <ChatMessageBubble
            key={message.id}
            message={message}
            isMine={message.user_id === currentUserId}
          />
        ))}
      </ul>
    </div>
  );
}

export default ChatMessageList;
