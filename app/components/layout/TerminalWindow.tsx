import type { ReactNode } from "react";

interface TerminalWindowProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

interface TerminalLineProps {
  prompt?: string;
  command?: string;
  output?: ReactNode;
}

export function TerminalLine({
  prompt = "visitor@tat-tran:~$",
  command,
  output,
}: TerminalLineProps) {
  return (
    <div className="mb-2">
      {command && (
        <div className="flex gap-2 flex-wrap">
          <span className="text-neon-green shrink-0">{prompt}</span>
          <span className="text-text-primary">{command}</span>
        </div>
      )}
      {output && (
        <div className="text-text-muted pl-0 mt-1">{output}</div>
      )}
    </div>
  );
}

export function TerminalWindow({
  title = "terminal",
  children,
  className = "",
}: TerminalWindowProps) {
  return (
    <div
      className={`bg-bg-surface border-2 border-border-dim overflow-hidden ${className}`}
    >
      {/* Title bar */}
      <div className="flex items-center gap-2 px-4 py-2 bg-bg-dark border-b border-border-dim">
        <span className="w-3 h-3 rounded-full bg-error-red" aria-hidden="true" />
        <span className="w-3 h-3 rounded-full bg-pixel-yellow" aria-hidden="true" />
        <span className="w-3 h-3 rounded-full bg-neon-green" aria-hidden="true" />
        <span className="ml-2 font-display text-pixel-xs text-text-dim">
          {title}
        </span>
      </div>
      {/* Content */}
      <div className="p-4 font-body text-vt-base overflow-y-auto max-h-120">
        {children}
      </div>
    </div>
  );
}
