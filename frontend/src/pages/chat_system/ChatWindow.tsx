import { useState } from "react";
import { Link } from "react-router";
import API from "../../API/api";
import type { Chat } from "../../API/types";
import ChatAvatar from "./ChatAvatar";
import ChatMessageInput from "./ChatMessageInput";
import ChatMessageList from "./ChatMessageList";
import ChatRequestBar from "./ChatRequestBar";
import useChatMessages from "./useChatMessages";

type ChatWindowProps = {
  chat: Chat;
  currentUserId: number;
  onChatUpdated: (chat: Chat) => void;
};

function ChatWindow({ chat, currentUserId, onChatUpdated }: ChatWindowProps) {
  const {
    messages,
    hasMore,
    isLoading,
    isLoadingOlder,
    error,
    loadOlder,
    addMessage,
  } = useChatMessages(chat.id);
  const [sendError, setSendError] = useState<string | null>(null);

  const otherUser =
    chat.initiator.id === currentUserId ? chat.recipient : chat.initiator;

  // returns true if the message was sent
  async function handleSend(content: string) {
    setSendError(null);
    try {
      const message = await API.sendMessage(chat.id, content);
      addMessage(message);
      return true;
    } catch (err) {
      console.error("Failed to send the message:", err);
      setSendError(
        Array.isArray(err) ? err.join(", ") : "Could not send the message.",
      );
      return false;
    }
  }

  return (
    <div className="ch-window">
      <header className="ch-window-header">
        {/* back to the list (small screens) */}
        <Link to="/chats" className="ch-back" aria-label="Back to the chats">
          &larr;
        </Link>
        <ChatAvatar user={otherUser} size={40} />
        <h2>{otherUser.name}</h2>
      </header>

      {isLoading && <p className="ch-window-info">Loading...</p>}
      {error && (
        <p className="ch-window-info" role="alert">
          {error}
        </p>
      )}

      {!isLoading && (
        <ChatMessageList
          messages={messages}
          currentUserId={currentUserId}
          hasMore={hasMore}
          isLoadingOlder={isLoadingOlder}
          onLoadOlder={loadOlder}
        />
      )}

      <footer className="ch-window-footer">
        {sendError && <p role="alert">{sendError}</p>}

        {chat.status === "accepted" ? (
          <ChatMessageInput onSend={handleSend} />
        ) : (
          <ChatRequestBar
            chat={chat}
            currentUserId={currentUserId}
            otherUserName={otherUser.name}
            onChatUpdated={onChatUpdated}
          />
        )}
      </footer>
    </div>
  );
}

export default ChatWindow;
