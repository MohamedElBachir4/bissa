"use client";

import { useEffect, useState } from "react";

const EVENT = "bissa:toast";
export const showToast = (message: string) => window.dispatchEvent(new CustomEvent(EVENT, { detail: message }));

export function Toast() {
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const onToast = (e: Event) => {
      setMessage((e as CustomEvent<string>).detail);
      setVisible(true);
      clearTimeout(timer);
      timer = setTimeout(() => setVisible(false), 2600);
    };
    window.addEventListener(EVENT, onToast);
    return () => {
      window.removeEventListener(EVENT, onToast);
      clearTimeout(timer);
    };
  }, []);

  return (
    <div role="status" className={`pointer-events-none fixed inset-x-0 bottom-6 z-40 mx-auto w-fit rounded-full bg-cocoa px-5 py-3 text-sm text-ivory shadow-lg transition-opacity ${visible ? "opacity-100" : "opacity-0"}`}>
      {message}
    </div>
  );
}
