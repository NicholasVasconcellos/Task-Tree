'use client';

import { useState, useRef, useEffect } from "react";
import SuggestedChanges from "./SuggestedChanges";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface FieldChange {
  field: string;
  from: string | null;
  to: string | null;
}

interface InterviewPanelProps {
  objectType: string;
  objectId: string;
  objectData: Record<string, unknown>;
  onApply: (changes: FieldChange[]) => void;
  onClose: () => void;
}

const MAX_EXCHANGES = 10;

export default function InterviewPanel({
  objectType,
  objectId,
  objectData,
  onApply,
  onClose,
}: InterviewPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [exchangeCount, setExchangeCount] = useState(0);
  const [suggestedChanges, setSuggestedChanges] = useState<
    FieldChange[] | null
  >(null);
  const [suggestions, setSuggestions] = useState<string[] | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Start the conversation automatically
  useEffect(() => {
    sendMessage(`Please help me refine this ${objectType}.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendMessage = async (text: string) => {
    const userMessage: Message = { role: "user", content: text };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);
    setSuggestions(null);

    try {
      const response = await fetch("/api/ai/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          object_type: objectType,
          objectId,
          objectData,
          messages: updatedMessages,
          exchangeCount,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessages([
          ...updatedMessages,
          { role: "assistant", content: data.error || "Something went wrong." },
        ]);
        return;
      }

      setMessages([
        ...updatedMessages,
        { role: "assistant", content: data.reply },
      ]);
      setExchangeCount(data.exchangeCount);

      if (data.suggestedChanges) {
        setSuggestedChanges(data.suggestedChanges);
      }
      if (data.suggestions) {
        setSuggestions(data.suggestions);
      }
    } catch {
      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: "Failed to connect to the refine service.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || exchangeCount >= MAX_EXCHANGES) return;
    sendMessage(input.trim());
  };

  const handleSuggestionClick = (suggestion: string) => {
    if (isLoading || exchangeCount >= MAX_EXCHANGES) return;
    sendMessage(suggestion);
  };

  const handleApply = () => {
    if (!suggestedChanges) return;
    setIsApplying(true);
    onApply(suggestedChanges);
  };

  return (
    <div className="flex flex-col h-full border rounded-lg bg-white shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
        <div>
          <h3 className="text-sm font-semibold">
            Refine {objectType}
          </h3>
          <span className="text-xs text-gray-500">
            Exchange {exchangeCount}/{MAX_EXCHANGES}
          </span>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-lg"
        >
          &times;
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg px-3 py-2 text-sm text-gray-500">
              Thinking...
            </div>
          </div>
        )}

        {suggestedChanges && (
          <SuggestedChanges
            changes={suggestedChanges}
            onApply={handleApply}
            onDismiss={() => setSuggestedChanges(null)}
            isApplying={isApplying}
          />
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested options */}
      {suggestions && !suggestedChanges && (
        <div className="px-4 py-2 border-t bg-gray-50 flex flex-wrap gap-2">
          {suggestions.map((s, i) => (
            <button
              key={i}
              onClick={() => handleSuggestionClick(s)}
              disabled={isLoading}
              className="px-2 py-1 text-xs rounded-full border bg-white hover:bg-blue-50 text-gray-700 disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-3 border-t flex gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            exchangeCount >= MAX_EXCHANGES
              ? "Maximum exchanges reached"
              : "Type your response..."
          }
          disabled={isLoading || exchangeCount >= MAX_EXCHANGES}
          className="flex-1 resize-none border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-50"
          rows={2}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim() || exchangeCount >= MAX_EXCHANGES}
          className="px-4 py-2 text-sm font-medium rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 self-end"
        >
          Send
        </button>
      </form>
    </div>
  );
}
