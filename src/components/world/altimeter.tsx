"use client";

import { useEffect, useState } from "react";
import { stops } from "@/world/stops";
import styles from "./world.module.css";

/** The climb as a height gauge: the top of the list is the top of the mountain. */
export function Altimeter({ onSelect }: { onSelect: (id: string) => void }) {
  const [current, setCurrent] = useState(stops[0].id);

  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setCurrent(entry.target.id)),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    stops.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) seen.observe(section);
    });
    return () => seen.disconnect();
  }, []);

  return (
    <nav className={styles.altimeter} aria-label="Places on the mountain" data-outside>
      <ol>
        {[...stops].reverse().map(({ id, name }) => (
          <li key={id}>
            <button type="button" aria-current={id === current ? "location" : undefined} onClick={() => onSelect(id)}>
              <span>{name}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
