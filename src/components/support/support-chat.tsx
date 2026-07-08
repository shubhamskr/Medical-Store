"use client";

import { cn } from "@/lib/utils";

type Message = {
  id: string;
  sender: "CUSTOMER" | "ADMIN";
  message: string;
  createdAt: string;
};

export function SupportChat({ messages }: { messages: Message[] }) {
  return (
    <div className="space-y-3">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={cn(
            "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
            msg.sender === "CUSTOMER"
              ? "ml-auto bg-amber-100 text-amber-950"
              : "mr-auto bg-slate-100 text-slate-900"
          )}
        >
          <p className="text-xs font-semibold opacity-70">
            {msg.sender === "CUSTOMER" ? "You" : "Nestro Support"}
          </p>
          <p className="mt-1 whitespace-pre-wrap">{msg.message}</p>
          <p className="mt-2 text-xs opacity-60">
            {new Date(msg.createdAt).toLocaleString("en-IN")}
          </p>
        </div>
      ))}
    </div>
  );
}
