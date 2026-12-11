import { useEffect, useRef } from "react";
import mermaid from "mermaid";
mermaid.initialize({ startOnLoad: false, theme: "dark" });

export default function Mermaid({ code }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!code || !ref.current) return;
    mermaid
      .render("m" + Math.random().toString(36).slice(2), code)
      .then(({ svg }) => (ref.current.innerHTML = svg))
      .catch(() => (ref.current.innerHTML = "<pre class='err'>" + code + "</pre>"));
  }, [code]);
  return <div className="diagram" ref={ref} />;
}
