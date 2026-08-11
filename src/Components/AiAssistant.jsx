import { useEffect, useRef, useState } from "react";
import { RiRobot2Fill, RiCloseLine, RiSendPlaneFill } from "react-icons/ri";
import api from "../Services/api";

const AiAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: `👋 Hello!

I'm Bolt, your Supplement AI Assistant.

Ask me anything about:

• Protein
• Creatine
• Pre Workout
• Supplements
• Nutrition`,
    },
  ]);

  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const sendMessage = async () => {
    if (question.trim() === "") return;

    const userQuestion = question;

    setMessages((prev) => [
      ...prev,
      {
        sender: "user",
        text: userQuestion,
      },
    ]);

    setQuestion("");
    setLoading(true);

    try {
      const res = await api.post("/Ai/ask", {
        question: userQuestion,
      });

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: res.data.answer,
        },
      ]);
    } catch (err) {
      console.log(err);

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "❌ Failed to connect to AI.",
        },
      ]);
    }

    setLoading(false);
  };

  return (
    <>
      {/* Premium Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="
          fixed
          bottom-6
          right-6
          w-[60px]
          h-[60px]
          rounded-full
          bg-black
          text-yellow-400
          shadow-[0_8px_32px_rgba(0,0,0,0.25)]
          flex
          items-center
          justify-center
          text-[28px]
          hover:scale-[1.04]
          active:scale-95
          transition-all
          duration-300
          ease-out
          z-[9999]
        "
      >
        <RiRobot2Fill className={isOpen ? "rotate-12 transition-transform duration-300" : "transition-transform duration-300"} />
      </button>

      {/* Premium Chat Window */}
      <div
        className={`
          fixed
          bottom-28
          right-3 sm:right-6
          w-[calc(100vw-1.5rem)]
          sm:w-[380px]
          h-[70vh]
          sm:h-[620px]
          max-h-[82vh]
          bg-white
          rounded-[1.25rem]
          shadow-[0_12px_48px_rgba(0,0,0,0.12),0_4px_16px_rgba(0,0,0,0.04)]
          border
          border-gray-100/80
          overflow-hidden
          flex
          flex-col
          z-[9999]
          origin-bottom-right
          transition-all
          duration-500
          ease-[cubic-bezier(0.23,1,0.32,1)]
          ${
            isOpen
              ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
              : "opacity-0 scale-95 translate-y-4 pointer-events-none"
          }
        `}
      >
        {/* Sleek Header */}
        <div className="relative bg-black px-5 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-3.5">
            <div className="relative flex items-center justify-center w-9 h-9 bg-white/10 rounded-full backdrop-blur-sm">
              <RiRobot2Fill className="text-xl text-yellow-400" />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-[2px] border-black rounded-full"></span>
            </div>
            <div className="flex flex-col">
              <h2 className="font-semibold text-[15px] text-white tracking-wide leading-tight">Bolt AI</h2>
              <span className="text-[12px] text-gray-400 font-medium mt-0.5">Always here to help</span>
            </div>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            className="text-[22px] text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors active:scale-95"
          >
            <RiCloseLine />
          </button>
        </div>

        {/* Conversation Area */}
        <div className="flex-1 overflow-y-auto p-5 bg-[#F8FAFC] space-y-5 custom-scrollbar">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${
                msg.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] px-4 py-3 text-[14px] leading-[1.6] whitespace-pre-wrap shadow-sm ${
                  msg.sender === "user"
                    ? "bg-gradient-to-br from-yellow-400 to-[#FACC15] text-black rounded-2xl rounded-tr-[4px] font-medium"
                    : "bg-white text-gray-800 border border-gray-100 rounded-2xl rounded-tl-[4px]"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-100 px-4 py-3.5 rounded-2xl rounded-tl-[4px] shadow-sm flex items-center gap-1.5 h-[48px]">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
              </div>
            </div>
          )}

          <div ref={bottomRef} className="h-1"></div>
        </div>

        {/* Integrated Input Footer */}
        <div className="bg-white p-4 border-t border-gray-50 z-10">
          <div className="relative flex items-center bg-gray-50/50 border border-gray-200 focus-within:border-gray-300 focus-within:bg-white focus-within:shadow-[0_2px_12px_rgba(0,0,0,0.04)] rounded-xl transition-all duration-300 p-1">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  sendMessage();
                }
              }}
              placeholder="Ask Bolt about supplements..."
              className="
                flex-1
                bg-transparent
                px-3
                py-2.5
                text-[14px]
                outline-none
                text-gray-800
                placeholder:text-gray-400
              "
            />

            <button
              onClick={sendMessage}
              disabled={question.trim() === ""}
              className="
                bg-black
                text-yellow-400
                w-[38px]
                h-[38px]
                flex
                items-center
                justify-center
                rounded-lg
                hover:bg-gray-900
                active:scale-95
                disabled:opacity-20
                disabled:hover:bg-black
                disabled:active:scale-100
                transition-all
                duration-200
                shadow-sm
              "
            >
              <RiSendPlaneFill className="text-[18px] ml-0.5" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AiAssistant;