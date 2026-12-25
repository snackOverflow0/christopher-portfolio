import { useCallback, useEffect, useState } from "react";

export type Say = (message: string) => void;

export function useToast(): [string | null, Say] {
  const [message, setMessage] = useState<{ text: string } | null>(null);
  useEffect(() => {
    if (!message) return;
    // Longer messages stay longer.
    const timer = setTimeout(() => setMessage(null), 2200 + message.text.length * 45);
    return () => clearTimeout(timer);
  }, [message]);
  return [message?.text ?? null, useCallback((text: string) => setMessage({ text }), [])];
}

export function Toast({ message }: { message: string | null }) {
  return <div className="toast" role="status" data-on={message !== null || undefined}>{message}</div>;
}
