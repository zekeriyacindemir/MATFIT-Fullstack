import { useEffect, useState } from "react";

/** Kelimeleri harf harf yazıp silen satır (daktilo etkisi) */
export default function RotatingWord({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[i % words.length];
    let t: ReturnType<typeof setTimeout>;
    if (!deleting && text === word) t = setTimeout(() => setDeleting(true), 1600);
    else if (deleting && text === "") {
      setDeleting(false);
      setI((v) => v + 1);
    } else
      t = setTimeout(
        () => setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1)),
        deleting ? 40 : 85
      );
    return () => clearTimeout(t);
  }, [text, deleting, i, words]);

  return (
    <span aria-live="off">
      {text}
      <span className="caret" aria-hidden>
        |
      </span>
    </span>
  );
}
