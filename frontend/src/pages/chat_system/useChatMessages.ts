import { useEffect, useState } from "react";
import API from "../../API/api";
import type { ChatMessage } from "../../API/types";

function useChatMessages(chatId: number) {
  const [messages, setMessages] = useState<ChatMessage[]>([]); // oldest -> newest
  const [nextCursor, setNextCursor] = useState<number | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // initial load: only the newest messages (newest 20 first)
  useEffect(() => {
    let isCurrent = true;

    async function loadNewest() {
      try {
        const page = await API.getChatMessages(chatId);
        if (!isCurrent) return;
        setMessages(page.messages);
        setNextCursor(page.nextCursor);
        setHasMore(page.hasMore);
      } catch (err) {
        console.error("Failed to load the messages:", err);
        if (isCurrent) setError("Could not load the messages.");
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    loadNewest();
    return () => {
      isCurrent = false;
    };
  }, [chatId]);

  // load the next older page (the cursor = id of the oldest loaded message)
  async function loadOlder() {
    if (!hasMore || nextCursor === null || isLoadingOlder) return;

    setIsLoadingOlder(true);
    try {
      const page = await API.getChatMessages(chatId, nextCursor);
      setMessages((current) => [...page.messages, ...current]);
      setNextCursor(page.nextCursor);
      setHasMore(page.hasMore);
    } catch (err) {
      console.error("Failed to load older messages:", err);
      setError("Could not load older messages.");
    } finally {
      setIsLoadingOlder(false);
    }
  }

  // add a new message at the bottom
  function addMessage(message: ChatMessage) {
    setMessages((current) => [...current, message]);
  }

  return {
    messages,
    hasMore,
    isLoading,
    isLoadingOlder,
    error,
    loadOlder,
    addMessage,
  };
}

export default useChatMessages;
