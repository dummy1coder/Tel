import { useState, useEffect, useRef } from "react";
import echo from "../../utils/echo";

export default function PatientMessages() {
  const [doctors, setDoctors] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [onlineDoctors, setOnlineDoctors] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  // ✅ NEW STATE
  const [newMessage, setNewMessage] = useState("");

  const chatEndRef = useRef(null);
  const typingTimeout = useRef(null);

  const patient = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("auth_token");

  /* ---------------- FETCH DOCTORS ---------------- */
  useEffect(() => {
    if (!token) return;

    fetch("/api/patient/messages", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setDoctors(Array.isArray(data) ? data : []))
      .catch(console.error);
  }, [token]);

  /* ---------------- FETCH MESSAGES ---------------- */
  useEffect(() => {
    if (!selectedDoctor?.id || !token) return;
    setLoadingMessages(true);

    fetch(`/api/patient/messages/conversation/${selectedDoctor.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setMessages(data))
      .catch(console.error)
      .finally(() => setLoadingMessages(false));
  }, [selectedDoctor, token]);

  /* ---------------- REAL-TIME ---------------- */
  useEffect(() => {
    if (!patient?.id) return;

    const channel = echo.private(`conversation.${patient.id}`);

    channel.listen("MessageSent", (msg) => {
      if (
        msg.sender_id === selectedDoctor?.id ||
        msg.receiver_id === selectedDoctor?.id
      ) {
        setMessages((prev) => [...prev, msg]);
        scrollToBottom();
      }
    });

    channel.listen("MessageUnsent", ({ id }) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === id
            ? {
                ...m,
                content: null,
                image: null,
                deleted_at: new Date().toISOString(),
              }
            : m
        )
      );
    });

    return () => {
      channel.stopListening("MessageSent");
      channel.stopListening("MessageUnsent");
    };
  }, [selectedDoctor, patient.id]);

  /* ---------------- TYPING ---------------- */
  useEffect(() => {
    if (!patient?.id) return;

    const channel = echo.private(`typing.${patient.id}`);

    channel.listen("UserTyping", (e) => {
      if (e.from_id === selectedDoctor?.id) {
        setIsTyping(true);
        clearTimeout(typingTimeout.current);
        typingTimeout.current = setTimeout(() => setIsTyping(false), 2000);
      }
    });

    return () => channel.stopListening("UserTyping");
  }, [selectedDoctor, patient.id]);

  /* ---------------- ONLINE ---------------- */
  useEffect(() => {
    const channel = echo.join("online");

    channel.here(setOnlineDoctors);
    channel.joining((u) =>
      setOnlineDoctors((prev) => [...prev, u])
    );
    channel.leaving((u) =>
      setOnlineDoctors((prev) =>
        prev.filter((x) => x.id !== u.id)
      )
    );

    return () => channel.unsubscribe();
  }, []);

  const scrollToBottom = () =>
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });

  /* ---------------- SEND MESSAGE ---------------- */
  const handleSend = async () => {
    if (!selectedDoctor?.id || !newMessage.trim()) return;

    try {
      const res = await fetch(
        `/api/patient/messages/${selectedDoctor.id}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ content: newMessage }),
        }
      );

      if (!res.ok) return;

      const data = await res.json();
      setMessages((prev) => [...prev, data]);
      setNewMessage("");
      scrollToBottom();
    } catch (err) {
      console.error(err);
    }
  };

  /* ---------------- TYPING SEND ---------------- */
  const handleTyping = (e) => {
    setNewMessage(e.target.value);

    if (!selectedDoctor?.id) return;

    fetch(`/api/patient/typing/${selectedDoctor.id}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }).catch(console.error);
  };

  return (
    <div className="flex min-h-screen gap-4 p-4 bg-gray-50">
      {/* Sidebar */}
      <div className="w-1/3 bg-white rounded shadow p-3">
        {doctors.map((d) => (
          <div
            key={d.id}
            onClick={() => setSelectedDoctor(d)}
            className={`p-2 cursor-pointer rounded ${
              selectedDoctor?.id === d.id
                ? "bg-blue-200"
                : "hover:bg-blue-100"
            }`}
          >
            <p className="font-semibold">{d.full_name}</p>
            <p className="text-sm text-gray-500 truncate">
              {d.last_message}
            </p>
          </div>
        ))}
      </div>

      {/* Chat */}
      <div className="flex-1 bg-white rounded shadow p-4 flex flex-col">
        {selectedDoctor ? (
          <>
            <h3 className="font-semibold mb-3">
              Chat with {selectedDoctor.full_name}
              {onlineDoctors.some(
                (u) => u.id === selectedDoctor.id
              ) ? (
                <span className="text-green-500 ml-2 text-sm">
                  ● Online
                </span>
              ) : (
                <span className="text-gray-400 ml-2 text-sm">
                  Offline
                </span>
              )}
            </h3>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-2">
              {loadingMessages ? (
                <p className="text-gray-400 italic">
                  Loading messages...
                </p>
              ) : messages.length ? (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-2 rounded max-w-[70%] ${
                      m.sender_id === patient.id
                        ? "bg-blue-600 text-white self-end ml-auto"
                        : "bg-gray-200"
                    }`}
                  >
                    {m.deleted_at ? (
                      <p className="italic text-gray-300">
                        This message was deleted
                      </p>
                    ) : (
                      <>
                        {m.image && (
                          <img
                            src={m.image}
                            alt="attachment"
                            className="rounded mb-1 max-w-full"
                          />
                        )}
                        {m.content && <p>{m.content}</p>}
                      </>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-gray-400 italic">
                  No messages yet
                </p>
              )}

              {isTyping && (
                <p className="text-sm italic text-gray-400">
                  Doctor is typing...
                </p>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* ✅ INPUT SECTION */}
            <div className="mt-3 flex gap-2">
              <input
                placeholder="Type a message..."
                value={newMessage}
                onChange={handleTyping}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                className="flex-1 border p-2 rounded"
              />
              <button
                onClick={handleSend}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Send
              </button>
            </div>
          </>
        ) : (
          <p className="text-center text-gray-500">
            Select a doctor to view messages
          </p>
        )}
      </div>
    </div>
  );
}
