import type { ChatUser } from "../../API/types";

type ChatAvatarProps = {
  user: ChatUser;
  size?: number;
};

// profile picture of a chat user (grey circle if there is none)
function ChatAvatar({ user, size = 48 }: ChatAvatarProps) {
  if (!user.profile_pic)
    return (
      <span
        className="ch-avatar ch-avatar-fallback"
        style={{ width: size, height: size }}
      />
    );

  return (
    <img
      className="ch-avatar"
      src={user.profile_pic}
      alt=""
      width={size}
      height={size}
    />
  );
}

export default ChatAvatar;
