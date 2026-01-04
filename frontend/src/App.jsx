import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import NotificationContainer from "./components/NotificationContainer";
import { useNotifications } from "./hooks/useNotifications";
import { subscribeNotifications } from "./utils/notify";
import Welcome from "./pages/Welcome";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import UploadProject from "./pages/UploadProject";
import UpdateProject from "./pages/UpdateProject";
import RegisterProject from "./pages/RegisterProject";
import Chat from "./pages/Chat";
import Resources from "./pages/Resources";
import AdminDashboard from "./pages/AdminDashboard";
import MyProjects from "./pages/MyProjects";
import Requests from "./pages/Requests";
import Messages from "./pages/Messages";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import api from "./api";
import { socket } from "./socket";

export default function App(){
  const [user,setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { notifications, removeNotification, showSuccess, showInfo, addNotification } = useNotifications();

  useEffect(()=> {
    const tok = localStorage.getItem("token");
    if(tok) {
      api.get("/auth/me")
        .then(r => { 
          setUser(r.data.user); 
        })
        .catch(()=>{ 
          localStorage.removeItem("token"); 
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const logout = () => { 
    localStorage.removeItem("token"); 
    setUser(null); 
    navigate("/"); 
  };

  const handleLogin = (userData) => {
    setUser(userData);
    showSuccess("Login Successful", `Welcome back, ${userData.name}!`);
  };

  useEffect(() => {
    const unsubscribe = subscribeNotifications((detail) => {
      if (!detail) return;
      const { type, title, message } = detail;
      addNotification({ type, title, message });
    });
    return () => unsubscribe();
  }, [addNotification]);

  useEffect(() => {
    if (!user) {
      socket.disconnect();
      return;
    }
    if (!socket.connected) {
      socket.connect();
    }
    socket.emit("registerUser", { userId: user._id });
    return () => {
      socket.off("connect");
    };
  }, [user]);

  // Socket.io notifications
  useEffect(() => {
    if (!user) return;

    socket.on("connect", () => {
      console.log("Socket connected for notifications");
    });

    socket.on("projectUploaded", (data) => {
      showInfo("New Project", `${data.userName} uploaded a new project: ${data.projectTitle}`);
    });

    socket.on("memberJoined", (data) => {
      showInfo("New Member", `${data.userName} joined your project: ${data.projectTitle}`);
    });

    socket.on("memberRequest", (data) => {
      showInfo("Member Request", `${data.userName} wants to join your project: ${data.projectTitle}`);
    });

    socket.on("projectUpdated", (data) => {
      showInfo("Project Updated", `${data.projectTitle} has been updated`);
    });

    socket.on("newMessage", (data) => {
      if (data.userId !== user._id) {
        showInfo("New Message", `${data.userName} sent a message in ${data.projectTitle}`);
      }
    });

    return () => {
      socket.off("projectUploaded");
      socket.off("memberJoined");
      socket.off("memberRequest");
      socket.off("projectUpdated");
      socket.off("newMessage");
    };
  }, [user, showInfo]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--ph-background)]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#d0ddf0] border-t-[var(--ph-primary)]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <NotificationContainer notifications={notifications} onRemove={removeNotification} />
      <Navbar user={user} onLogout={logout} notifications={notifications}/>
      <main className="flex-1">
        <Routes>
        <Route path="/" element={<Welcome/>} />
        <Route path="/login" element={user ? <Navigate to={user.role === "admin" ? "/admin/dashboard" : "/dashboard"} /> : <Login onLogin={handleLogin}/>} />
        <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <Signup/>} />
        
        {/* Protected Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute user={user}>
            <Dashboard user={user}/>
          </ProtectedRoute>
        } />
        <Route path="/upload" element={
          <ProtectedRoute user={user}>
            <UploadProject/>
          </ProtectedRoute>
        } />
        <Route path="/update/:id" element={
          <ProtectedRoute user={user}>
            <UpdateProject/>
          </ProtectedRoute>
        } />
        <Route path="/register" element={
          <ProtectedRoute user={user}>
            <RegisterProject user={user}/>
          </ProtectedRoute>
        } />
        <Route path="/chat/:projectId" element={
          <ProtectedRoute user={user}>
            <Chat user={user}/>
          </ProtectedRoute>
        } />
        <Route path="/resources" element={
          <ProtectedRoute user={user}>
            <Resources/>
          </ProtectedRoute>
        } />
        <Route path="/my-projects" element={
          <ProtectedRoute user={user}>
            <MyProjects user={user}/>
          </ProtectedRoute>
        } />
        <Route path="/requests" element={
          <ProtectedRoute user={user}>
            <Requests user={user}/>
          </ProtectedRoute>
        } />
        <Route path="/messages" element={
          <ProtectedRoute user={user}>
            <Messages user={user}/>
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute user={user}>
            <Profile user={user}/>
          </ProtectedRoute>
        } />
        
        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute user={user} requireAdmin={true}>
            <AdminDashboard user={user}/>
          </ProtectedRoute>
        } />

        <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
