import { useState } from "react";
import API from "../../API/api";
import type { Chat } from "../../API/types";

type ChatRequestBarProps = {
  chat: Chat;
  currentUserId: number;
  otherUserName: string;
  onChatUpdated: (chat: Chat) => void;
};

// shown instead of the text box while the chat is not accepted
function ChatRequestBar({
  chat,
  currentUserId,
  otherUserName,
  onChatUpdated,
}: ChatRequestBarProps) {
  const [isAnswering, setIsAnswering] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isRecipient = chat.recipient.id === currentUserId;

  async function handleAnswer(answer: "accept" | "decline") {
    setIsAnswering(true);
    setError(null);
    try {
      const updatedChat =
        answer === "accept"
          ? await API.acceptChat(chat.id)
          : await API.declineChat(chat.id);
      onChatUpdated(updatedChat);
    } catch (err) {
      console.error("Failed to answer the chat request:", err);
      setError(Array.isArray(err) ? err.join(", ") : "Something went wrong.");
    } finally {
      setIsAnswering(false);
    }
  }

  if (chat.status === "declined")
    return <p className="ch-request-bar">This conversation request was declined.</p>;

  // the recipient decides
  if (isRecipient)
    return (
      <div className="ch-request-bar">
        <p>{otherUserName} wants to chat with you.</p>
        <div className="ch-request-actions">
          <button
            type="button"
            onClick={() => handleAnswer("accept")}
            disabled={isAnswering}
          >
            Accept
          </button>
          <button
            type="button"
            onClick={() => handleAnswer("decline")}
            disabled={isAnswering}
          >
            Decline
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
      </div>
    );

  // the initiator waits
  return (
    <p className="ch-request-bar">
      Waiting for {otherUserName} to accept your request. You can write more
      messages after they accept.
    </p>
  );
}

export default ChatRequestBar;
