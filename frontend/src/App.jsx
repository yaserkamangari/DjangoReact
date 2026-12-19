import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./assets/layouts/Layout";
import HomePage from "./assets/pages/HomePage";
import LoginUser from "./assets/pages/LoginUser";
import UserProfile from "./assets/pages/UserProfile";
import UserCourseFile from "./assets/pages/UserCourseFile";
import UserQuizzes from "./assets/pages/UserQuizzes";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="/login" element={<LoginUser />} />
          <Route path="/userprofile" element={<UserProfile />} />
          <Route path="/usercoursefile" element={<UserCourseFile />} />
          <Route path="/userquizzes" element={<UserQuizzes />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;