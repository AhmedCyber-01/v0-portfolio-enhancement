import type { CSSProperties } from "react"

/* A section title whose letters arrive one after another. */
export function Title({ children }: { children: string }) {
  return (
    <h2 className="title" data-reveal aria-label={children}>
      {children.split(" ").map((word, w, words) => {
        const before = words.slice(0, w).join(" ").length
        return (
          <span key={w} aria-hidden>
            {[...word].map((letter, i) => (
              <b key={i} style={{ "--i": before + i } as CSSProperties}>
                {letter}
              </b>
            ))}{" "}
          </span>
        )
      })}
    </h2>
  )
}

/* Text that lights up word by word while it is scrolled through. */
export function Lit({ children }: { children: string }) {
  return (
    <p className="lit">
      {children.split(" ").map((word, i) => (
        <span key={i}>{word} </span>
      ))}
    </p>
  )
}
