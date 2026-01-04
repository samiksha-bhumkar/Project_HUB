import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { socket } from "../socket";
import api from "../api";

export default function Chat({ user }){
  const { projectId } = useParams();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [typingUsers, setTypingUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [members, setMembers] = useState([]);
  const [activeChat, setActiveChat] = useState("all");
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if(!projectId || !user) return;

    // Connect socket if not connected
    if (!socket.connected) {
    socket.connect();
    }
    
    socket.emit("joinRoom", { projectId, userName: user?.name || "Anonymous", userId: user._id });

    // Load existing messages
    api.get(`/chat/messages/${projectId}`)
      .then(r => setMessages(r.data))
      .catch(() => {});

    // Load members
    api.get(`/projects/${projectId}`)
      .then(r => setMembers(r.data?.teamMembers || r.data?.members || []))
      .catch(() => {});

    // Listen for new messages
    socket.on("newMessage", (m) => {
      setMessages(prev => [...prev, m]);
    });

    // Listen for system messages
    socket.on("systemMessage", (m) => {
      setMessages(prev => [...prev, { text: m.text, createdAt: Date.now(), userName: "System" }]);
    });

    // Listen for typing indicators
    socket.on("userTyping", ({ userName, userId }) => {
      if (userId !== user._id) {
        setTypingUsers(prev => {
          const filtered = prev.filter(u => u.userId !== userId);
          return [...filtered, { userName, userId }];
        });

        // Clear typing indicator after 3 seconds
        setTimeout(() => {
          setTypingUsers(prev => prev.filter(u => u.userId !== userId));
        }, 3000);
      }
    });

    // Listen for user joined/left
    socket.on("userJoined", ({ userName, userId }) => {
      setOnlineUsers(prev => {
        if (!prev.find(u => u.userId === userId)) {
          return [...prev, { userName, userId }];
        }
        return prev;
      });
    });

    socket.on("userLeft", ({ userId }) => {
      setOnlineUsers(prev => prev.filter(u => u.userId !== userId));
    });

    socket.on("onlineUsers", (users) => {
      setOnlineUsers(users.filter(u => u.userId !== user._id));
    });

    return () => {
      socket.emit("leaveRoom", { projectId, userId: user._id });
      socket.off("newMessage");
      socket.off("systemMessage");
      socket.off("userTyping");
      socket.off("userJoined");
      socket.off("userLeft");
      socket.off("onlineUsers");
    };
  }, [projectId, user]);

  const handleTyping = (e) => {
    setText(e.target.value);

    if (!isTyping) {
      setIsTyping(true);
      socket.emit("typing", { projectId, userName: user?.name, userId: user?._id });
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 1000);
  };

  const send = () => {
    if(!text.trim()) return;
    
    socket.emit("sendMessage", { 
      projectId, 
      senderId: user?._id, 
      senderName: user?.name || "Anon", 
      text,
      receiverId: activeChat !== "all" ? activeChat : undefined,
    });
    setText("");
    setIsTyping(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm("Are you sure you want to delete this message?")) return;
    
    try {
      await api.delete(`/chat/messages/${messageId}`);
      setMessages(prev => prev.filter(m => m._id !== messageId));
    } catch (err) {
      console.error("Failed to delete message:", err);
      alert(err?.response?.data?.message || "Failed to delete message");
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="grid lg:grid-cols-4 gap-6">
        <aside className="lg:col-span-1 card h-[32rem] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-700">Team Members</h3>
            <span className="text-xs text-gray-500">{members.length}</span>
          </div>
          <div className="space-y-2">
            <button
              onClick={() => setActiveChat("all")}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition ${
                activeChat === "all"
                  ? "bg-[#E6F0FF] text-[#1A73E8] shadow-md"
                  : "hover:bg-[#eef3ff] text-[#5c6f8f] hover:text-[#1A73E8]"
              }`}
            >
              Group Chat
            </button>
            {members.map((member) => (
              <button
                key={member.user?._id || member.user}
                onClick={() => setActiveChat(member.user?._id || member.user)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition ${
                  activeChat === (member.user?._id || member.user)
                    ? "bg-[#E6F0FF] text-[#1A73E8] shadow-md"
                    : "hover:bg-[#eef3ff] text-[#5c6f8f] hover:text-[#1A73E8]"
                }`}
              >
                <span>{member.user?.name || "Member"}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 capitalize">
                  {member.role}
                </span>
              </button>
            ))}
          </div>
        </aside>
        <div className="lg:col-span-3 card">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Project Chat</h2>
              <p className="text-xs text-gray-500">Connected as {user?.name}</p>
            </div>
            {onlineUsers.length > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {onlineUsers.slice(0, 3).map((u, i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded-full bg-green-500 border-2 border-white flex items-center justify-center text-white text-xs font-bold"
                      title={u.userName}
                    >
                      {u.userName.charAt(0).toUpperCase()}
                    </div>
                  ))}
                </div>
                <span className="text-sm text-gray-600">
                  {onlineUsers.length} {onlineUsers.length === 1 ? "user" : "users"} online
                </span>
              </div>
            )}
          </div>

          {/* Messages Container */}
          <div className="border-2 border-gray-200 rounded-lg p-4 h-96 overflow-y-auto mb-4 bg-gray-50">
          {messages
            .filter((m) => {
              if (activeChat === "all") return true;
              const targetId = activeChat?.toString();
              const receiverId = (m.receiver?._id || m.receiver)?.toString();
              const senderId = (m.sender?._id || m.sender)?.toString();
              return (
                (senderId === user?._id && receiverId === targetId) ||
                (senderId === targetId && receiverId === user?._id)
              );
            })
            .map((m, i) => {
            const isOwn =
              m.sender === user?._id ||
              m.sender?._id === user?._id ||
              m.senderId === user?._id;
            const displayName = m.senderName || m.userName || (isOwn ? "You" : "Member");
            const canDelete = isOwn && m.type !== "system";
            return (
              <div key={i} className={`mb-4 last:mb-0 flex ${isOwn ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[70%] ${isOwn ? "text-right" : "text-left"}`}>
                  <div className="flex items-center gap-2 mb-1 justify-between">
                    <span className="text-xs text-gray-500">
                      {new Date(m.createdAt || m.timestamp || Date.now()).toLocaleTimeString()}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-800">
                        {displayName}
                      </span>
                      {canDelete && (
                        <button
                          onClick={() => handleDeleteMessage(m._id)}
                          className="text-red-500 hover:text-red-700 text-xs opacity-70 hover:opacity-100 transition"
                          title="Delete message"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  </div>
                  <div
                    className={`px-4 py-2 rounded-2xl shadow-sm ${
                      isOwn
                        ? "bg-gradient-to-r from-[#1A73E8] to-[#0F4C81] text-white ml-auto"
                        : "bg-white text-gray-800"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              </div>
            );
          })}
          
          {/* Typing Indicator */}
          {typingUsers.length > 0 && (
            <div className="mb-2">
              <div className="flex items-center gap-2 text-sm text-gray-500 italic">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                </div>
                <span>
                  {typingUsers.map(u => u.userName).join(", ")} {typingUsers.length === 1 ? "is" : "are"} typing...
                </span>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

          {/* Input Area */}
          <div className="flex gap-2">
            <input
              className="flex-1 border-2 border-[#e2e8f5] p-3 rounded-xl focus:border-[#1A73E8] focus:outline-none transition shadow-sm hover:shadow-md bg-white"
              value={text}
              onChange={handleTyping}
              onKeyPress={handleKeyPress}
              placeholder="Type a message... (Press Enter to send)"
            />
            <button
              className="btn px-6 disabled:opacity-50"
              onClick={send}
              disabled={!text.trim()}
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
