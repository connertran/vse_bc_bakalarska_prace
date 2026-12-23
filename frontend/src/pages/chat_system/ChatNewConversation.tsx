import { useEffect, useState } from "react";
import { Link } from "react-router";
import API from "../../API/api";
import type { Chat, UserProfile } from "../../API/types";
import ChatAvatar from "./ChatAvatar";
import ChatMessageInput from "./ChatMessageInput";

type ChatNewConversationProps = {
  otherUserId: number;
  onChatCreated: (chat: Chat) => void;
};

// right side when there is no chat with the user yet:
// the first message creates the chat request
function ChatNewConversation({
  otherUserId,
  onChatCreated,
}: ChatNewConversationProps) {
  const [otherUser, setOtherUser] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;

    async function loadUser() {
      try {
        const user = await API.getUser(otherUserId);
        if (isCurrent) setOtherUser(user);
      } catch (err) {
        console.error("Failed to load the user:", err);
        if (isCurrent) setError("Could not find this user.");
      }
    }

    loadUser();
    return () => {
      isCurrent = false;
    };
  }, [otherUserId]);

  async function handleSend(content: string) {
    setSendError(null);
    try {
      const chat = await API.createChat(otherUserId, content);
      onChatCreated(chat);
      return true;
    } catch (err) {
      console.error("Failed to start the chat:", err);
      setSendError(
        Array.isArray(err) ? err.join(", ") : "Could not send the message.",
      );
      return false;
    }
  }

  if (error)
    return (
      <p className="ch-window-info" role="alert">
        {error}
      </p>
    );
  if (!otherUser) return <p className="ch-window-info">Loading...</p>;

  return (
    <div className="ch-window">
      <header className="ch-window-header">
        <Link to="/chats" className="ch-back" aria-label="Back to the chats">
          &larr;
        </Link>
        <ChatAvatar user={otherUser} size={40} />
        <h2>{otherUser.name}</h2>
      </header>

      <div className="ch-new-info">
        <p>
          Send a message to {otherUser.name} to start a conversation. You can
          keep chatting after they accept your request.
        </p>
      </div>

      <footer className="ch-window-footer">
        {sendError && <p role="alert">{sendError}</p>}
        <ChatMessageInput onSend={handleSend} />
      </footer>
    </div>
  );
}

export default ChatNewConversation;
