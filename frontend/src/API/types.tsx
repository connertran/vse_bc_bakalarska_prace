type UserLoginData = {
  email: string;
  password: string;
};

type UserRegisterData = {
  name: string;
  email: string;
  alt_email: string;
  password: string;
  tel_number: string;
  bio: string;
  year_of_study: number;
};

type CourseInsertData = {
  code: string;
  name: string;
  semester: string;
  faculty: string;
  url: string;
};

// GET /users/:id
type UserProfile = {
  id: number;
  name: string;
  email: string;
  email_verified: boolean;
  alt_email: string | null;
  alt_email_verified: boolean;
  tel_number: string | null;
  profile_pic: string;
  bio: string | null;
  year_of_study: number | null;
  role: string;
  hourly_rate: number | null;
  university: { id: number; name: string; email_domain: string } | null;
  faculties: { id: number; name: string }[];
};

// GET /reviews/users/:userId/rating
type UserRating = {
  average: number | null;
  count: number;
};

// GET /sessions/users/:userId/completed
type CompletedSessions = {
  as_requester: string;
  as_provider: string;
  total: string;
};

// GET /courses/user/:id
type UserCourse = {
  id: number;
  course_code: string;
  name: string;
  syllabus_url: string;
  is_active: boolean;
  course_status: string;
  confidence_in_explaining: number;
  fav_topics: string | null;
  notification_enabled?: boolean; // only show to admin or the user themselves
};

type CourseSearchResult = {
  id: number;
  course_code: string;
  name: string;
  description: string | null;
  syllabus_url: string;
  is_active: boolean;
  faculty_id: number;
};

type CourseSearchBy = "code" | "name";

// GET /users/recommended, /users/course/code, /users/course/name
type HelperUser = {
  id: number;
  name: string;
  profile_pic: string;
  bio: string | null;
  year_of_study: number | null;
  university_id: number | null;
  hourly_rate: number | null;
  email_verified: boolean;
  alt_email_verified: boolean;
  university_name: string | null;
  study_program: string | null;
  course_codes: string[];
  completed_help_requests: number;
  average_rating: number | null;
};

type UserCourseInsertData = {
  user_id: number;
  course_id: number;
  course_status: string;
  confidence_in_explaining: number;
  fav_topics?: string;
  notification_enabled: boolean;
};

// POST /help-requests request body
type HelpRequestInsertData = {
  user_id: number;
  title: string;
  description: string;
  deadline: string; // ISO date-time
  budget?: number;
  urgency?: string;
  course_id?: number;
};

// POST /offers request body
type OfferInsertData = {
  user_id: number;
  help_request_id: number;
  message: string;
  proposed_price: number;
};

// response of POST /offers API
type Offer = {
  message: string;
  proposed_price: string;
  status: string;
  created_at: string;
  user_id: number;
  help_request_id: number;
};

// GET /offers/help-requests/:id (ranked helpers with their offer)
type HelpRequestOffer = {
  message: string;
  proposed_price: string;
  status: string;
  created_at: string;
  user: HelperUser;
};

// GET /offers/users/:userId
type UserOffer = {
  message: string;
  proposed_price: string;
  status: string;
  created_at: string;
  help_request_id: number;
  help_request_title: string;
  help_request_status: string;
  help_request_deadline: string;
  course_code: string | null;
  course_name: string | null;
};

// response of POST /help-requests API
type HelpRequest = {
  id: number;
  title: string;
  description: string;
  budget: string | null;
  urgency: string | null;
  status: string;
  deadline: string;
  created_at: string;
  updated_at: string;
  user_id: number;
  course_id: number | null;
};

// GET /help-requests (+ /users/:userId, /users/:userId/portfolio)
type HelpRequestWithCourse = HelpRequest & {
  course_code: string | null;
  course_name: string | null;
};

// GET /help-requests/:id (help request - detailed page)
type HelpRequestDetail = HelpRequestWithCourse & {
  faculty_name: string | null;
  university_name: string | null;
  poster_name: string;
  poster_profile_pic: string;
  poster_email_verified: boolean;
  poster_alt_email_verified: boolean;
  poster_university_name: string | null;
  poster_faculty_name: string | null;
};

// the other users in a chat
type ChatUser = {
  id: number;
  name: string;
  profile_pic: string | null;
};

type ChatStatus = "pending" | "accepted" | "declined";

// GET /chats (initiator = the user who sent the first message)
type Chat = {
  id: number;
  status: ChatStatus;
  created_at: string;
  responded_at: string | null;
  initiator: ChatUser;
  recipient: ChatUser;
};

// a message in a chat
type ChatMessage = {
  id: number;
  content: string;
  is_read: boolean;
  sent_at: string;
  chat_id: number;
  user_id: number; // the sender
};

// GET /chats/:chatId/messages (dont fetch all messages at once, but in chunks)
type ChatMessagesPage = {
  messages: ChatMessage[]; // oldest -> newest
  nextCursor: number | null; // use as "before" param (see backend function)
  hasMore: boolean;
};

export type {
  Chat,
  ChatUser,
  ChatStatus,
  ChatMessage,
  ChatMessagesPage,
  Offer,
  UserOffer,
  HelpRequestOffer,
  OfferInsertData,
  HelpRequestDetail,
  HelpRequestWithCourse,
  HelpRequest,
  HelpRequestInsertData,
  HelperUser,
  UserCourseInsertData,
  CourseSearchResult,
  CourseSearchBy,
  UserCourse,
  UserLoginData,
  UserRegisterData,
  CourseInsertData,
  UserProfile,
  UserRating,
  CompletedSessions,
};
