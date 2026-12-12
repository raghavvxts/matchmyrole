import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

export const CopyButton = ({
  text,
  label = "Copy",
}: {
  text: string;
  label?: string;
}) => {
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          setFailed(false);
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch (e) {
          setFailed(true);
        }
      }}
      className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-caption font-semibold
                 border border-white/8 text-[#A1A1AA] hover:text-white hover:border-white/15
                 hover:bg-white/4 transition-all"
    >
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      {failed
        ? "Copy failed — select text instead"
        : copied
          ? "Copied!"
          : label}
    </button>
  );
};

export const AILoader = ({ msg }: { msg: string }) => (
  <div className="desk-loading" role="status">
    <span aria-hidden="true" />
    <p>{msg}</p>
  </div>
);
