import { NavLink } from "react-router";
import type { Chat } from "../../API/types";
import { formatDateTime } from "../create_requests/timeFormatHelpers";
import ChatAvatar from "./ChatAvatar";

type ChatHomeCardProps = {
  chat: Chat;
  currentUserId: number;
};

// one chat in the left list => opens the conversation on the right
function ChatHomeCard({ chat, currentUserId }: ChatHomeCardProps) {
  const { id, status, created_at, initiator, recipient } = chat;

  const otherUser = initiator.id === currentUserId ? recipient : initiator;

  return (
    <NavLink
      to={`/chats/${id}`}
      className={({ isActive }) => `ch-card${isActive ? " is-selected" : ""}`}
    >
      <ChatAvatar user={otherUser} />

      <div className="ch-card-body">
        <header className="ch-card-header">
          <h2>{otherUser.name}</h2>
          <span className={`ch-status ch-status-${status}`}>{status}</span>
        </header>

        <p className="ch-date">Started: {formatDateTime(created_at)}</p>
      </div>
    </NavLink>
  );
}

export default ChatHomeCard;
