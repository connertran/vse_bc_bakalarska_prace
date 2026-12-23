import { useState, type FormEvent } from "react";

type ChatMessageInputProps = {
  onSend: (content: string) => Promise<boolean>;
};

// text box + send button
function ChatMessageInput({ onSend }: ChatMessageInputProps) {
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const content = text.trim();
    if (!content || isSending) return;

    setIsSending(true);
    const isSent = await onSend(content);
    if (isSent) setText("");
    setIsSending(false);
  }

  return (
    <form className="ch-input" onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Aa"
        maxLength={4000}
        aria-label="Message"
        autoComplete="off"
      />
      <button type="submit" disabled={isSending || !text.trim()}>
        Send
      </button>
    </form>
  );
}

export default ChatMessageInput;
