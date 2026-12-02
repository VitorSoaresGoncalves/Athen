import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import "./NotebookPicker.css";

type NotebookOption = { id: string; title: string };

export function NotebookPicker({ notebooks, selectedId, disabled, maxHeight, onSelect }: {
  notebooks: NotebookOption[];
  selectedId: string;
  disabled: boolean;
  maxHeight: number;
  onSelect: (id: string) => void;
}) {
  const listId = useId();
  const selectedLabelId = useId();
  const [expanded, setExpanded] = useState(false);
  const [activeId, setActiveId] = useState(selectedId);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionsRef = useRef(new Map<string, HTMLButtonElement>());
  const unavailable = disabled || notebooks.length === 0;
  const open = expanded && !unavailable;
  const selected = notebooks.find((item) => item.id === selectedId);

  useLayoutEffect(() => {
    if (open) optionsRef.current.get(activeId)?.focus();
  }, [open, activeId]);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setExpanded(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  function show(id = selectedId) {
    if (unavailable) return;
    setActiveId(id);
    setExpanded(true);
  }

  function close() {
    setExpanded(false);
    triggerRef.current?.focus();
  }

  return (
    <div ref={rootRef} className="notebook-picker" onPointerDown={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
      }}>
      <button ref={triggerRef} type="button" className="notebook-picker__trigger" aria-label="Selecionar notebook" aria-describedby={selectedLabelId}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? listId : undefined} disabled={unavailable}
        onClick={() => { if (open) close(); else show(); }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            show(event.key === "ArrowUp" ? notebooks.at(-1)?.id : selectedId);
          }
        }}>
        <span id={selectedLabelId}>{selected?.title || "Sem título"}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={open ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"} /></svg>
      </button>
      {open && (
        <ul id={listId} role="listbox" aria-label="Notebooks disponíveis" className="notebook-picker__list" style={{ maxHeight }}
          onKeyDown={(event) => {
            const index = notebooks.findIndex((item) => item.id === activeId);
            const next = event.key === "Home" ? 0 : event.key === "End" ? notebooks.length - 1
              : event.key === "ArrowDown" ? (index + 1) % notebooks.length
                : event.key === "ArrowUp" ? (index - 1 + notebooks.length) % notebooks.length : null;
            if (next !== null) {
              event.preventDefault();
              setActiveId(notebooks[next].id);
            }
          }}>
          {notebooks.map((item) => (
            <li key={item.id} role="presentation">
              <button type="button" role="option" aria-selected={item.id === selectedId} tabIndex={item.id === activeId ? 0 : -1}
                ref={(element) => { if (element) optionsRef.current.set(item.id, element); else optionsRef.current.delete(item.id); }}
                className="notebook-picker__option" onFocus={() => setActiveId(item.id)}
                onClick={() => { close(); onSelect(item.id); }}>
                <span>{item.title || "Sem título"}</span>
                {item.id === selectedId && <span className="notebook-picker__check" aria-hidden="true">✓</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
