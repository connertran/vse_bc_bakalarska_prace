import axios from "axios";
import type {
  UserLoginData,
  UserRegisterData,
  CourseInsertData,
  UserProfile,
  UserRating,
  CompletedSessions,
  UserCourse,
  CourseSearchResult,
  CourseSearchBy,
  UserCourseInsertData,
  HelperUser,
  HelpRequest,
  HelpRequestWithCourse,
  HelpRequestDetail,
  HelpRequestInsertData,
  Offer,
  UserOffer,
  OfferInsertData,
  HelpRequestOffer,
  Chat,
  ChatMessage,
  ChatMessagesPage,
} from "./types";
import { getTokenFromLocalStorage } from "../auth/localStorage";

const BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:3001";

class API {
  // restore the saved token on page load so a refresh keeps the user logged in
  static token: string | null = getTokenFromLocalStorage()?.token ?? null;

  static async request(endpoint: string, data = {}, method = "get") {
    console.debug("API Call:", endpoint, data, method);

    const url = `${BASE_URL}/${endpoint}`;

    const headers = { Authorization: `Bearer ${API.token}` };

    // only GET requests use the url query (otherwise e.g. the text of a chat
    // message would be visible in the url and in the server logs)
    const params = method === "get" ? data : undefined;

    try {
      return (await axios({ url, method, data, params, headers })).data;
    } catch (err) {
      if (!axios.isAxiosError(err)) throw [String(err)];

      console.error("API Erorr:", err.response);

      const message = err.response?.data?.error?.message ?? err.message;
      throw Array.isArray(message) ? message : [message];
    }
  }

  // Signup for site
  static async signup(data: UserRegisterData) {
    let res = await this.request(`auth/register`, data, "post");
    // backend responds with { user: {..., token} }
    return res.user;
  }

  // Login for site
  static async login(data: UserLoginData) {
    let res = await this.request(`auth/login`, data, "post");
    return res.user;
  }

  static async insertCourse(data: CourseInsertData) {
    let res = await this.request(`courses`, data, "post");
    return res.course;
  }

  // Get a user's profile (+ their university and faculties)
  static async getUser(id: number): Promise<UserProfile> {
    let res = await this.request(`users/${id}`);
    return res.user;
  }

  // Get a user's average rating and # of reviews
  static async getUserRating(id: number): Promise<UserRating> {
    let res = await this.request(`reviews/users/${id}/rating`);
    return res.rating;
  }

  // Get # of completed sessions of a user
  static async getUserCompletedSessions(
    id: number,
  ): Promise<CompletedSessions> {
    let res = await this.request(`sessions/users/${id}/completed`);
    return res.completed;
  }

  // Get all courses of a user by user ID
  static async getUserCourses(id: number): Promise<UserCourse[]> {
    let res = await this.request(`courses/user/${id}`);
    return res.courses;
  }

  // Add a course to user's portfolio
  static async addCourseToUser(data: UserCourseInsertData) {
    let res = await this.request(`courses/user`, data, "post");
    return res.userCourse;
  }

  // toggle the notification
  static async updateCourseNotification(
    userId: number,
    courseId: number,
    isEnabled: boolean,
  ) {
    let res = await this.request(
      `courses/user/${userId}/${courseId}/notification`,
      { notification_enabled: isEnabled },
      "patch",
    );
    return res.userCourse;
  }

  // Remove a course from a user's portfolio
  static async deleteUserCourse(userId: number, courseId: number) {
    let res = await this.request(
      `courses/user/${userId}/${courseId}`,
      {},
      "delete",
    );
    return res.deleted;
  }

  // search courses by course code or by name
  static async searchCourses(
    q: string,
    by: CourseSearchBy,
  ): Promise<CourseSearchResult[]> {
    let res = await this.request(`courses/search/${by}`, { q });
    return res.courses;
  }

  // returns first 50 recommended users (default)
  static async getRecommendedUsers(): Promise<HelperUser[]> {
    let res = await this.request(`users/recommended`);
    return res.users;
  }

  // returns first 50 users having (by course code or name)
  static async searchUsersByCourse(
    q: string,
    by: CourseSearchBy,
  ): Promise<HelperUser[]> {
    let res = await this.request(`users/course/${by}`, { q });
    return res.users;
  }

  // save a new help request
  static async createHelpRequest(
    data: HelpRequestInsertData,
  ): Promise<HelpRequest> {
    let res = await this.request(`help-requests`, data, "post");
    return res.helpRequest;
  }

  // get help requests: from the portfolio courses
  static async getPortfolioHelpRequests(
    id: number,
  ): Promise<HelpRequestWithCourse[]> {
    let res = await this.request(`help-requests/users/${id}/portfolio`);
    return res.helpRequests;
  }

  // get help request by id
  static async getHelpRequest(id: number): Promise<HelpRequestDetail> {
    let res = await this.request(`help-requests/${id}`);
    return res.helpRequest;
  }

  // return other courses of the same course (for recommendations)
  static async getRelatedHelpRequests(
    id: number,
  ): Promise<HelpRequestWithCourse[]> {
    let res = await this.request(`help-requests/${id}/related`);
    return res.helpRequests;
  }

  // get all user's help requests
  static async getUserHelpRequests(
    id: number,
  ): Promise<HelpRequestWithCourse[]> {
    let res = await this.request(`help-requests/users/${id}`);
    return res.helpRequests;
  }

  // send an offer to help with a help request
  static async createOffer(data: OfferInsertData): Promise<Offer> {
    let res = await this.request(`offers`, data, "post");
    return res.offer;
  }

  // owner accepts / declines an offer (if accepted, all other pending offers are rejected)
  static async updateOfferStatus(
    helpRequestId: number,
    userId: number,
    status: "accepted" | "rejected",
  ): Promise<HelpRequestOffer[]> {
    let res = await this.request(
      `offers/help-requests/${helpRequestId}/users/${userId}`,
      { status },
      "patch",
    );
    return res.offers;
  }

  // all offers sent by the user (newest first)
  static async getUserOffers(userId: number): Promise<UserOffer[]> {
    let res = await this.request(`offers/users/${userId}`);
    return res.offers;
  }

  // get the ranked helpers (+ their offer) of a help request
  static async getHelpRequestOffers(
    helpRequestId: number,
  ): Promise<HelpRequestOffer[]> {
    let res = await this.request(`offers/help-requests/${helpRequestId}`);
    return res.offers;
  }

  // if the user already sent an offer to a help request
  static async getUserOffer(
    userId: number,
    helpRequestId: number,
  ): Promise<Offer | null> {
    let res = await this.request(
      `offers/users/${userId}/help-requests/${helpRequestId}`,
    );
    return res.offer;
  }

  // all chats of the logged in user (newest first)
  static async getChats(): Promise<Chat[]> {
    let res = await this.request(`chats`);
    return res.chats;
  }

  // start a chat with a user: creates a pending chat request + the first message
  static async createChat(recipientId: number, content: string): Promise<Chat> {
    let res = await this.request(
      `chats`,
      { recipient_id: recipientId, content },
      "post",
    );
    return res.chat;
  }

  // the newest messages of a chat; "before" = id of the oldest loaded message
  static async getChatMessages(
    chatId: number,
    before?: number,
    limit = 20,
  ): Promise<ChatMessagesPage> {
    return await this.request(`chats/${chatId}/messages`, { limit, before });
  }

  // send a message (the chat must be accepted)
  static async sendMessage(
    chatId: number,
    content: string,
  ): Promise<ChatMessage> {
    let res = await this.request(
      `messages`,
      { chat_id: chatId, content },
      "post",
    );
    return res.message;
  }

  // the recipient accepts a chat request
  static async acceptChat(chatId: number): Promise<Chat> {
    let res = await this.request(`chats/${chatId}/accept`, {}, "patch");
    return res.chat;
  }

  // the recipient declines a chat request
  static async declineChat(chatId: number): Promise<Chat> {
    let res = await this.request(`chats/${chatId}/decline`, {}, "patch");
    return res.chat;
  }
}
export default API;
