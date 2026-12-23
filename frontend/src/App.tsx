import { BrowserRouter, Routes, Route } from "react-router";
import Home from "./pages/home/Home";
import LoginForm from "./auth/LoginForm";
import RegisterForm from "./auth/RegisterForm";
import Navbar from "./components/Navbar";
import InsertCoursesPage from "./pages/admin/InsertCoursesPage";
import Portfolio from "./pages/portfolio/Portfolio";
import CreateRequests from "./pages/create_requests/CreateRequests";
import HelpRequests from "./pages/help_requests/HelpRequests";
import HelpRequestDetail from "./pages/help_request_detail/HelpRequestDetail";
import MyRequests from "./pages/my_requests/MyRequests";
import ChatHome from "./pages/chat_system/ChatHome";

function App({ router: RouterComponent = BrowserRouter }) {
  return (
    <RouterComponent>
      <Navbar />
      <Routes>
        <Route path="/login" element={<LoginForm />} />
        <Route path="/register" element={<RegisterForm />} />
        <Route path="/admin/insert-courses" element={<InsertCoursesPage />} />
        <Route path="/portfolio/:id" element={<Portfolio />} />
        <Route path="/create-requests" element={<CreateRequests />} />
        <Route path="/help-requests" element={<HelpRequests />} />
        <Route path="/help-requests/:id" element={<HelpRequestDetail />} />
        <Route path="/my-requests" element={<MyRequests />} />
        <Route path="/chats" element={<ChatHome />} />
        <Route path="/chats/:chatId" element={<ChatHome />} />
        <Route path="/chats/with/:userId" element={<ChatHome />} />
        <Route path="/" element={<Home />} />
      </Routes>
    </RouterComponent>
  );
}

export default App;
