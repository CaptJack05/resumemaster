"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { parseResumeHtml, blocksToHtml, type ResumeBlock, type BlockType } from "./html-parser";

/* ─── Toolbar ─────────────────────────────────────────────────────── */
function ToolbarButton({
  title, active, onClick, children,
}: {
  title: string; active?: boolean; onClick: () => void; children: React.ReactNode;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`h-7 min-w-[28px] rounded-lg px-2 text-xs font-semibold transition-all ${
        active
          ? "bg-brand-600 text-white shadow-sm"
          : "text-[var(--text-secondary)] hover:bg-[var(--surface-3)] hover:text-[var(--text-primary)]"
      }`}
    >
      {children}
    </button>
  );
}

function Toolbar({ html, onUpdate }: { html: string; onUpdate: (newHtml: string) => void }) {
  function wrap(tag: string, openTag: string, closeTag: string) {
    const cleaned = html.trim();
    if (cleaned.startsWith(openTag) && cleaned.endsWith(closeTag)) {
      onUpdate(cleaned.slice(openTag.length, cleaned.length - closeTag.length));
    } else {
      onUpdate(`${openTag}${html}${closeTag}`);
    }
  }

  const isBold   = html.includes("<strong>");
  const isItalic = html.includes("<em>");
  const isUnder  = html.includes("<u>");

  return (
    <div
      className="flex items-center gap-0.5 rounded-lg border p-0.5 shadow-sm"
      style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}
    >
      <ToolbarButton title="Bold (⌘B)"      active={isBold}   onClick={() => wrap("strong", "<strong>", "</strong>")}><strong>B</strong></ToolbarButton>
      <ToolbarButton title="Italic (⌘I)"    active={isItalic} onClick={() => wrap("em", "<em>", "</em>")}><em>I</em></ToolbarButton>
      <ToolbarButton title="Underline (⌘U)" active={isUnder}  onClick={() => wrap("u", "<u>", "</u>")}><u>U</u></ToolbarButton>
      <div className="mx-1 h-4 w-px" style={{ background: "var(--border)" }} />
      <ToolbarButton title="Clear formatting" onClick={() => onUpdate(html.replace(/<[^>]+>/g, ""))}><span className="text-[10px]">Tx</span></ToolbarButton>
    </div>
  );
}

/* ─── Block type badge ────────────────────────────────────────────── */
const BLOCK_LABEL: Record<BlockType, string> = {
  heading1:  "H1",
  heading2:  "H2",
  heading3:  "H3",
  paragraph: "¶",
  bullet:    "•",
  divider:   "—",
  contact:   "@",
  badge:     "🏷",
  raw:       "</>",
};
const BLOCK_COLOR: Partial<Record<BlockType, string>> = {
  heading1:  "#6366f1",
  heading2:  "#8b5cf6",
  heading3:  "#0ea5e9",
  bullet:    "#10b981",
};

/* ─── Single Block Row ────────────────────────────────────────────── */
function BlockRow({
  block, index, total, focused, onFocus,
  onChange, onDelete, onMoveUp, onMoveDown,
}: {
  block: ResumeBlock;
  index: number;
  total: number;
  focused: boolean;
  onFocus: () => void;
  onChange: (id: string, html: string) => void;
  onDelete: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const blockColor = BLOCK_COLOR[block.type] ?? "var(--text-muted)";

  // Sync innerHTML when block.html changes externally (e.g. from toolbar)
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== block.html) {
      editorRef.current.innerHTML = block.html;
    }
  }, [block.html]);

  if (block.type === "divider") {
    return (
      <div className="group relative flex items-center gap-2 py-1">
        <hr className="flex-1" style={{ borderColor: "var(--border)" }} />
        <span className="text-[10px] text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100">divider</span>
        <button
          onClick={() => onDelete(block.id)}
          className="opacity-0 group-hover:opacity-100 rounded-md p-0.5 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950 transition text-[var(--text-muted)]"
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18M6 6l12 12"/>
          </svg>
        </button>
      </div>
    );
  }

  const fontSize =
    block.type === "heading1" ? "text-xl font-extrabold" :
    block.type === "heading2" ? "text-base font-bold" :
    block.type === "heading3" ? "text-sm font-semibold" :
    block.type === "contact"  ? "text-xs text-[var(--text-muted)]" :
    block.type === "bullet"   ? "text-sm" :
    "text-sm";

  return (
    <div
      className={`group relative rounded-xl border transition-all duration-150 ${focused ? "shadow-sm" : "border-transparent hover:border-[var(--border)]"}`}
      style={focused ? { borderColor: `${blockColor}55`, background: "var(--surface-1)" } : {}}
    >
      <div className="flex items-start gap-2 px-2 py-1.5">
        {/* Block type indicator */}
        <div className="mt-1 flex shrink-0 flex-col items-center gap-0.5">
          <span
            className="flex h-5 w-6 items-center justify-center rounded text-[9px] font-bold"
            style={{ background: `${blockColor}18`, color: blockColor }}
          >
            {BLOCK_LABEL[block.type]}
          </span>
          {/* Move buttons */}
          <div className="flex flex-col gap-px opacity-0 transition-opacity group-hover:opacity-100">
            <button
              disabled={index === 0}
              onClick={() => onMoveUp(block.id)}
              className="flex h-3.5 w-6 items-center justify-center rounded hover:bg-[var(--surface-3)] disabled:opacity-20 transition text-[var(--text-muted)]"
            >
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 15l-6-6-6 6"/></svg>
            </button>
            <button
              disabled={index === total - 1}
              onClick={() => onMoveDown(block.id)}
              className="flex h-3.5 w-6 items-center justify-center rounded hover:bg-[var(--surface-3)] disabled:opacity-20 transition text-[var(--text-muted)]"
            >
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"/></svg>
            </button>
          </div>
        </div>

        {/* Editable content */}
        <div className="flex-1 min-w-0">
          {/* Formatting toolbar — only when focused */}
          {focused && block.type !== "raw" && (
            <div className="mb-1.5 flex items-center gap-2 animate-fade-in">
              <Toolbar
                html={block.html}
                onUpdate={(newHtml) => onChange(block.id, newHtml)}
              />
              <select
                className="h-7 rounded-lg border px-1.5 text-[10px] font-medium transition"
                style={{ borderColor: "var(--border)", background: "var(--surface-2)", color: "var(--text-secondary)" }}
                value={block.type}
                onChange={(e) => {
                  // Just update via onChange with same html but different rendering
                  // The type doesn't change the content, only visual rendering
                  // We handle this by triggering a block type update through a custom event
                  const ev = new CustomEvent("block-type-change", { detail: { id: block.id, type: e.target.value } });
                  document.dispatchEvent(ev);
                }}
              >
                <option value="heading1">Heading 1</option>
                <option value="heading2">Heading 2</option>
                <option value="heading3">Heading 3</option>
                <option value="paragraph">Paragraph</option>
                <option value="bullet">Bullet</option>
                <option value="contact">Contact</option>
              </select>
            </div>
          )}

          {/* ContentEditable for editing */}
          <div
            ref={editorRef}
            contentEditable={block.type !== "raw"}
            suppressContentEditableWarning
            dangerouslySetInnerHTML={{ __html: block.html }}
            onFocus={onFocus}
            onInput={(e) => {
              const target = e.currentTarget;
              onChange(block.id, target.innerHTML);
            }}
            className={`outline-none leading-relaxed ${fontSize} ${block.type === "bullet" ? "pl-4 before:content-['•'] before:absolute before:left-2 relative" : ""}`}
            style={{
              color: block.type === "heading1" ? "var(--text-primary)" : block.type === "heading2" ? "var(--text-primary)" : "var(--text-secondary)",
              caretColor: blockColor,
            }}
          />
        </div>

        {/* Delete button */}
        <button
          onClick={() => onDelete(block.id)}
          className="mt-1 shrink-0 rounded-lg p-1 opacity-0 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950 group-hover:opacity-100"
          title="Delete block"
          style={{ color: "var(--text-muted)" }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18M6 6l12 12"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

/* ─── Main Block Editor ───────────────────────────────────────────── */
export type BlockEditorProps = {
  resumeHtml: string;
  onHtmlChange: (html: string) => void;
};

export function BlockEditor({ resumeHtml, onHtmlChange }: BlockEditorProps) {
  const [blocks, setBlocks] = useState<ResumeBlock[]>([]);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [parsed, setParsed] = useState(false);

  // Parse HTML into blocks on mount or when resumeHtml changes externally
  useEffect(() => {
    if (!parsed) {
      const b = parseResumeHtml(resumeHtml);
      setBlocks(b);
      setParsed(true);
    }
  }, [resumeHtml, parsed]);

  // Listen for block type change events from the select
  useEffect(() => {
    const handler = (e: Event) => {
      const { id, type } = (e as CustomEvent).detail;
      setBlocks((prev) => prev.map((b) => b.id === id ? { ...b, type, rawTag: undefined } : b));
    };
    document.addEventListener("block-type-change", handler);
    return () => document.removeEventListener("block-type-change", handler);
  }, []);

  // Convert blocks to HTML and notify parent whenever blocks change
  const emitChange = useCallback((updatedBlocks: ResumeBlock[]) => {
    const html = blocksToHtml(updatedBlocks, resumeHtml);
    onHtmlChange(html);
  }, [resumeHtml, onHtmlChange]);

  function updateBlock(id: string, html: string) {
    setBlocks((prev) => {
      const next = prev.map((b) => b.id === id ? { ...b, html, text: html.replace(/<[^>]+>/g, "") } : b);
      emitChange(next);
      return next;
    });
  }

  function deleteBlock(id: string) {
    setBlocks((prev) => {
      const next = prev.filter((b) => b.id !== id);
      emitChange(next);
      return next;
    });
  }

  function moveBlock(id: string, dir: "up" | "down") {
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === id);
      if (idx < 0) return prev;
      const next = [...prev];
      const swap = dir === "up" ? idx - 1 : idx + 1;
      if (swap < 0 || swap >= next.length) return prev;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      emitChange(next);
      return next;
    });
  }

  function addBlock(type: BlockType) {
    const newBlock: ResumeBlock = {
      id: `blk-new-${Date.now()}`,
      type,
      html: type === "divider" ? "" : "New " + type + " text",
      text: "New text",
      rawTag: type === "heading1" ? "h1" : type === "heading2" ? "h2" : type === "bullet" ? "li" : "p",
    };
    setBlocks((prev) => {
      const next = [...prev, newBlock];
      emitChange(next);
      return next;
    });
    setTimeout(() => setFocusedId(newBlock.id), 50);
  }

  if (!parsed) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-3">
        <span className="h-6 w-6 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
        <p className="text-xs text-[var(--text-muted)]">Parsing resume structure…</p>
      </div>
    );
  }

  return (
    <div className="space-y-1" onClick={() => setFocusedId(null)}>
      {/* Block list */}
      <div className="max-h-[480px] overflow-y-auto space-y-0.5 pr-1">
        {blocks.map((block, idx) => (
          <div key={block.id} onClick={(e) => e.stopPropagation()}>
            <BlockRow
              block={block}
              index={idx}
              total={blocks.length}
              focused={focusedId === block.id}
              onFocus={() => setFocusedId(block.id)}
              onChange={updateBlock}
              onDelete={deleteBlock}
              onMoveUp={(id) => moveBlock(id, "up")}
              onMoveDown={(id) => moveBlock(id, "down")}
            />
          </div>
        ))}
      </div>

      {/* Add block toolbar */}
      <div className="flex flex-wrap gap-1.5 pt-3 border-t" style={{ borderColor: "var(--border)" }}>
        <p className="w-full text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Add block</p>
        {([
          { type: "heading2" as BlockType, label: "+ Section Header", color: "#8b5cf6" },
          { type: "paragraph" as BlockType, label: "+ Paragraph", color: "#6b7280" },
          { type: "bullet"   as BlockType, label: "+ Bullet",    color: "#10b981" },
          { type: "divider"  as BlockType, label: "+ Divider",   color: "#94a3b8" },
        ]).map((item) => (
          <button
            key={item.type}
            onClick={() => addBlock(item.type)}
            className="rounded-full border px-3 py-1 text-[10px] font-semibold transition hover:opacity-80"
            style={{ borderColor: `${item.color}44`, color: item.color, background: `${item.color}0f` }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="text-[10px] text-[var(--text-muted)] leading-relaxed pt-1">
        Click on any block to edit. Use the toolbar for formatting. Drag ▲▼ to reorder. Changes auto-save.
      </p>
    </div>
  );
}
