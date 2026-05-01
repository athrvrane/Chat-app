import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function ChatRoom() {
  const { id } = useParams();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const setup = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUserId(user.id);

      // Load existing messages
      const { data } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", id)
        .order("created_at", { ascending: true });
      setMessages(data || []);

      // Listen for new messages in REALTIME
      const channel = supabase
        .channel("chat-room")
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "messages",
            filter: `conversation_id=eq.${id}`,
          },
          (payload) => {
            setMessages((prev) => [...prev, payload.new]);
          },
        )
        .subscribe();

      return () => supabase.removeChannel(channel);
    };

    setup();
  }, [id]);

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    await supabase
      .from("messages")
      .insert([
        { conversation_id: id, content: newMessage, sender_id: userId },
      ]);
    setNewMessage("");
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "90vh",
        padding: "10px",
      }}
    >
      <div style={{ flex: 1, overflowY: "auto", marginBottom: "10px" }}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              textAlign: msg.sender_id === userId ? "right" : "left",
              margin: "5px",
            }}
          >
            <span
              style={{
                background: msg.sender_id === userId ? "#007bff" : "#e9e9eb",
                color: msg.sender_id === userId ? "white" : "black",
                padding: "8px 12px",
                borderRadius: "15px",
                display: "inline-block",
              }}
            >
              {msg.content}
            </span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: "5px" }}>
        <input
          style={{ flex: 1 }}
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}
