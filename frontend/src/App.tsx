import { BrowserRouter, Routes, Route } from "react-router";
import Home from "./pages/home/Home";
import LoginForm from "./auth/LoginForm";
import RegisterForm from "./auth/RegisterForm";
import Navbar from "./components/Navbar";
import InsertCoursesPage from "./pages/admin/InsertCoursesPage";
import Portfolio from "./pages/portfolio/Portfolio";
import CreateRequests from "./pages/create_requests/CreateRequests";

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
        <Route path="/" element={<Home />} />
      </Routes>
    </RouterComponent>
  );
}

export default App;
