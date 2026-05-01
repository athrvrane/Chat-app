import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function ChatList() {
  const [chats, setChats] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchChats();
  }, []);

  const fetchChats = async () => {
    // Get the current logged-in user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    // Fetch conversations where the user is a participant
    const { data, error } = await supabase
      .from("conversation_participants")
      .select("conversation_id")
      .eq("user_id", user.id);

    if (error) {
      console.error("Error fetching chats:", error);
    } else {
      setChats(data || []);
    }
  };

  // This function handles the "Magic" of creating a chat if the DB is empty
  const createTestChat = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // 1. Create a row in the 'conversations' table
    const { data: conv, error: convErr } = await supabase
      .from("conversations")
      .insert({})
      .select()
      .single();

    if (convErr) {
      alert(
        "Error: Make sure you ran the SQL to create tables! " + convErr.message,
      );
      return;
    }

    // 2. Link your User ID to this new Conversation ID
    const { error: partErr } = await supabase
      .from("conversation_participants")
      .insert({
        conversation_id: conv.id,
        user_id: user.id,
      });

    if (partErr) {
      alert("Error linking user: " + partErr.message);
    } else {
      // 3. Refresh the list to show the new chat
      fetchChats();
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h2>My Chats</h2>
        <button
          onClick={handleLogout}
          style={{
            background: "#ff4444",
            color: "white",
            border: "none",
            padding: "5px 10px",
            borderRadius: "4px",
          }}
        >
          Logout
        </button>
      </div>

      <button
        onClick={createTestChat}
        style={{
          width: "100%",
          padding: "12px",
          background: "#2ecc71",
          color: "white",
          border: "none",
          borderRadius: "8px",
          fontSize: "16px",
          fontWeight: "bold",
          margin: "20px 0",
          cursor: "pointer",
        }}
      >
        + Start a New Test Chat
      </button>

      {chats.length === 0 ? (
        <p style={{ textAlign: "center", color: "#666" }}>
          No chats yet. Click the green button to start!
        </p>
      ) : (
        chats.map((chat) => (
          <div
            key={chat.conversation_id}
            onClick={() => navigate(`/chat/${chat.conversation_id}`)}
            style={{
              padding: "15px",
              borderBottom: "1px solid #eee",
              cursor: "pointer",
              background: "#fcfcfc",
              borderRadius: "8px",
              marginBottom: "10px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
            }}
          >
            <strong>💬 Chat:</strong> {chat.conversation_id.slice(0, 8)}...
            <div style={{ fontSize: "12px", color: "#888" }}>
              Tap to open messages
            </div>
          </div>
        ))
      )}
    </div>
  );
}
