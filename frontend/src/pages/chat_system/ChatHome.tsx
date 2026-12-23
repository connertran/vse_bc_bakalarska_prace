import { useEffect, useState } from "react";
import { useParams } from "react-router";
import API from "../../API/api";
import type { Chat } from "../../API/types";
import getCurrentUserId from "../../auth/getCurrentUserId";
import LoggedInStatusRedirection from "../../auth/LoggedInStatusRedirection";
import ChatHomeCard from "./ChatHomeCard";
import ChatPlaceholder from "./ChatPlaceholder";
import ChatWindow from "./ChatWindow";
import "./ChatHome.css";

function ChatHome() {
  const userId = API.token ? getCurrentUserId() : null;
  const { chatId } = useParams();
  const selectedChatId = chatId ? Number(chatId) : null;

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

  const selectedChat = chats.find((chat) => chat.id === selectedChatId);

  // text on the right side when there is no conversation to show
  let placeholderText = "No chats selected";
  if (selectedChatId && isLoading) placeholderText = "Loading...";
  else if (selectedChatId) placeholderText = "This chat does not exist.";

  return (
    <main className={`ch-layout${selectedChatId ? " has-selected-chat" : ""}`}>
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

      <section className="ch-conversation">
        {userId && selectedChat ? (
          // key => every chat starts with fresh messages
          <ChatWindow
            key={selectedChat.id}
            chat={selectedChat}
            currentUserId={userId}
            onChatUpdated={handleChatUpdated}
          />
        ) : (
          <ChatPlaceholder text={placeholderText} />
        )}
      </section>
    </main>
  );
}

export default ChatHome;
