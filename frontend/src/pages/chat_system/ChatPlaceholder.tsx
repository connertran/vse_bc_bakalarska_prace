type ChatPlaceholderProps = {
  text: string;
};

// shown on the right side when no conversation is open
function ChatPlaceholder({ text }: ChatPlaceholderProps) {
  return (
    <div className="ch-placeholder">
      <p>{text}</p>
    </div>
  );
}

export default ChatPlaceholder;
