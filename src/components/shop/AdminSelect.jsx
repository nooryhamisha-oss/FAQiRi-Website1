import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

const EDGE_GAP = 8;

export default function AdminSelect({ value, onChange, options, disabled = false, required = false, ariaLabel, dir = "auto" }) {
  const [open, setOpen] = useState(false);
  const [popup, setPopup] = useState(null);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);
  const listId = useId();
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));

  const close = () => setOpen(false);
  const placePopup = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = Math.min(Math.max(rect.width, 176), Math.max(120, window.innerWidth - EDGE_GAP * 2));
    const left = Math.min(Math.max(rect.left, EDGE_GAP), window.innerWidth - width - EDGE_GAP);
    const roomBelow = window.innerHeight - rect.bottom - EDGE_GAP * 2;
    const roomAbove = rect.top - EDGE_GAP * 2;
    const placeAbove = roomBelow < 180 && roomAbove > roomBelow;
    const maxHeight = Math.max(96, Math.min(300, (placeAbove ? roomAbove : roomBelow)));
    const page = triggerRef.current?.closest(".admin-page");
    const styles = page ? window.getComputedStyle(page) : null;
    setPopup({
      left, width, maxHeight, top: placeAbove ? undefined : rect.bottom + 5, bottom: placeAbove ? window.innerHeight - rect.top + 5 : undefined,
      surface: styles?.getPropertyValue("--admin-surface").trim(), text: styles?.getPropertyValue("--admin-text").trim(), line: styles?.getPropertyValue("--admin-line").trim(), green: styles?.getPropertyValue("--admin-green").trim(), fontFamily: styles?.fontFamily,
    });
  };

  useLayoutEffect(() => {
    if (!open) return undefined;
    placePopup();
    const reposition = () => placePopup();
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target) && !event.target.closest?.(`#${listId}`)) close();
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [listId, open]);

  useEffect(() => {
    if (open) optionRefs.current[selectedIndex]?.focus();
  }, [open, selectedIndex]);

  const choose = (option) => {
    onChange?.({ target: { value: option.value } });
    close();
    triggerRef.current?.focus();
  };

  const moveFocus = (event, index) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      const step = event.key === "ArrowDown" ? 1 : -1;
      optionRefs.current[(index + step + options.length) % options.length]?.focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      if (!open) setOpen(true);
      requestAnimationFrame(() => optionRefs.current[event.key === "Home" ? 0 : options.length - 1]?.focus());
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (open) choose(options[index]);
      else setOpen(true);
    }
  };

  return <div className="admin-select" ref={rootRef}>
    <button ref={triggerRef} type="button" className="admin-select-trigger" disabled={disabled} aria-label={ariaLabel} aria-required={required || undefined} aria-haspopup="listbox" aria-expanded={open} aria-controls={listId} onClick={() => setOpen((current) => !current)} onKeyDown={(event) => moveFocus(event, selectedIndex)}>
      <span>{options[selectedIndex]?.label || ""}</span><ChevronDown size={16} aria-hidden="true" />
    </button>
    {open && popup && createPortal(<div id={listId} className="admin-select-menu" role="listbox" dir={dir} style={{ left: popup.left, width: popup.width, maxHeight: popup.maxHeight, top: popup.top, bottom: popup.bottom, backgroundColor: popup.surface, color: popup.text, borderColor: popup.line, fontFamily: popup.fontFamily, "--admin-green": popup.green }}>
      {options.map((option, index) => <button key={option.value} ref={(node) => { optionRefs.current[index] = node; }} type="button" role="option" aria-selected={option.value === value} className="admin-select-option" onClick={() => choose(option)} onKeyDown={(event) => moveFocus(event, index)}>
        <span>{option.label}</span>{option.value === value && <Check size={15} aria-hidden="true" />}
      </button>)}
    </div>, document.body)}
  </div>;
}
