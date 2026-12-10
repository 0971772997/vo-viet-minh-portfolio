"use client";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const links = [["About", "#about"], ["Skills", "#skills"], ["Projects", "#projects"], ["Experience", "#experience"], ["Certificates", "#certificates"], ["Contact", "#contact"]];

export default function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav">
      <a href="#top" className="logo">VM</a>
      <button className="burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
      <nav className={open ? "links open" : "links"} aria-label="Main navigation">
        {links.map(([t, h]) => (<a key={h} href={h} onClick={() => setOpen(false)}>{t}</a>))}
      </nav>
    </header>
  );
}
