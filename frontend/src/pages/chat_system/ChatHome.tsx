import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import API from "../../API/api";
import type { Chat } from "../../API/types";
import getCurrentUserId from "../../auth/getCurrentUserId";
import LoggedInStatusRedirection from "../../auth/LoggedInStatusRedirection";
import ChatHomeCard from "./ChatHomeCard";
import ChatNewConversation from "./ChatNewConversation";
import ChatPlaceholder from "./ChatPlaceholder";
import ChatWindow from "./ChatWindow";
import "./ChatHome.css";

function ChatHome() {
  const navigate = useNavigate();
  const tokenUserId = API.token ? getCurrentUserId() : null;
  const userId = tokenUserId ? Number(tokenUserId) : null;
  const { chatId, userId: otherUserParam } = useParams();
  const selectedChatId = chatId ? Number(chatId) : null;
  const otherUserId = otherUserParam ? Number(otherUserParam) : null;

  const [chats, setChats] = useState<Chat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    let isCurrent = true;

    async function loadChats() {
      try {
        const data = await API.getChats();
        if (isCurrent) setChats(data);
      } catch (err) {
        console.error("Failed to load the chats:", err);
        if (isCurrent) setError("Could not load your chats.");
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    loadChats();
    return () => {
      isCurrent = false;
    };
  }, [userId]);

  // e.g. after the user accepted / declined a chat request
  function handleChatUpdated(updatedChat: Chat) {
    setChats((current) =>
      current.map((chat) => (chat.id === updatedChat.id ? updatedChat : chat)),
    );
  }

  // the first message was sent => show the new chat (newest on top)
  function handleChatCreated(newChat: Chat) {
    setChats((current) => [newChat, ...current]);
    navigate(`/chats/${newChat.id}`, { replace: true });
  }

  // a user can not chat with himself
  if (otherUserId !== null && otherUserId === userId)
    return <Navigate to="/chats" replace />;

  // /chats/with/:userId -> I must be one of the two users in the chat
  const chatWithUser = chats.find(
    (chat) =>
      chat.initiator.id === otherUserId || chat.recipient.id === otherUserId,
  );
  if (otherUserId !== null && chatWithUser)
    return <Navigate to={`/chats/${chatWithUser.id}`} replace />;

  const selectedChat = chats.find((chat) => chat.id === selectedChatId);
  const isConversationOpen = selectedChatId !== null || otherUserId !== null;

  // right side - the chat window / conversation
  let conversation;
  if (userId && selectedChat)
    conversation = (
      // key => every chat starts with fresh messages
      <ChatWindow
        key={selectedChat.id}
        chat={selectedChat}
        currentUserId={userId}
        onChatUpdated={handleChatUpdated}
      />
    );
  else if (userId && otherUserId !== null && !isLoading && !error)
    // no chat with this user yet => the first message starts it
    conversation = (
      <ChatNewConversation
        key={otherUserId}
        otherUserId={otherUserId}
        onChatCreated={handleChatCreated}
      />
    );
  else if (isConversationOpen && isLoading)
    conversation = <ChatPlaceholder text="Loading..." />;
  else if (selectedChatId !== null)
    conversation = <ChatPlaceholder text="This chat does not exist." />;
  else conversation = <ChatPlaceholder text="No chats selected" />;

  return (
    <main
      className={`ch-layout${isConversationOpen ? " has-selected-chat" : ""}`}
    >
      <LoggedInStatusRedirection />

      <aside className="ch-sidebar">
        <h1>Chats</h1>

        {isLoading && <p>Loading...</p>}
        {error && <p role="alert">{error}</p>}
        {!isLoading && !error && chats.length === 0 && (
          <p>You don't have any conversations yet.</p>
        )}

        {userId && (
          <ul className="ch-list">
            {chats.map((chat) => (
              <li key={chat.id}>
                <ChatHomeCard chat={chat} currentUserId={userId} />
              </li>
            ))}
          </ul>
        )}
      </aside>

      <section className="ch-conversation">{conversation}</section>
    </main>
  );
}

export default ChatHome;
