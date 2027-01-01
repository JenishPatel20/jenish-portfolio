"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import { studioItems } from "@/data/studio";
import type { StudioObjectId } from "@/world/studio";
import styles from "./world.module.css";

interface Props {
  selected: StudioObjectId | null;
  onSelect: (id: StudioObjectId | null) => void;
  onLeave: () => void;
}

export function StudioPanel({ selected, onSelect, onLeave }: Props) {
  const back = useRef<HTMLButtonElement>(null);
  const item = studioItems.find(({ id }) => id === selected);

  useEffect(() => back.current?.focus({ preventScroll: true }), []);

  return (
    <div className={styles.studio} role="dialog" aria-modal="true" aria-label="Inside the studio">
      <button ref={back} type="button" className="btn light" onClick={onLeave}>
        <ArrowLeft size={18} aria-hidden="true" />
        Back outside
      </button>
      <div className={styles.note} data-lenis-prevent aria-live="polite">
        <h2>{item?.name ?? "Inside the studio"}</h2>
        <p>{item?.text ?? "Pick something up. Each of these holds a piece of my story."}</p>
        {item?.list && (
          <dl>
            {item.list.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <div className={styles.objects}>
        {studioItems.map(({ id, name }) => (
          <button key={id} type="button" aria-pressed={id === selected} onClick={() => onSelect(id === selected ? null : id)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
