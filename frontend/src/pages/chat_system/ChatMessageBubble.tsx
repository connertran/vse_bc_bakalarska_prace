import type { ChatMessage } from "../../API/types";

type ChatMessageBubbleProps = {
  message: ChatMessage;
  isMine: boolean;
};

// HH:MM of the time the message was sent
function formatMessageTime(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// own messages on the right, messages of the other user on the left
function ChatMessageBubble({ message, isMine }: ChatMessageBubbleProps) {
  return (
    <li className={`ch-message${isMine ? " is-mine" : ""}`}>
      <p className="ch-bubble">{message.content}</p>
      <time className="ch-message-time" dateTime={message.sent_at}>
        {formatMessageTime(message.sent_at)}
      </time>
    </li>
  );
}

export default ChatMessageBubble;
