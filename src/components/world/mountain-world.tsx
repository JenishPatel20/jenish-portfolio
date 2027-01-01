"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLenis } from "lenis/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { projects } from "@/data/projects";
import { site } from "@/data/site";
import { studioItems } from "@/data/studio";
import type { WorldEngine } from "@/world/engine";
import type { LandmarkId } from "@/world/landmarks";
import { afterPaint } from "@/lib/after-paint";
import { stops } from "@/world/stops";
import type { StudioObjectId } from "@/world/studio";
import { Altimeter } from "./altimeter";
import styles from "./world.module.css";
import { StudioPanel } from "./studio-panel";
import { reportWorldFailure, useWorldMode } from "./use-world-mode";

const project = Object.fromEntries(projects.map((p) => [p.id, p]));

const labelText: Partial<Record<LandmarkId, string>> = {
  "chess-engine": "Chess engine",
  "ai-localization": "Robot in a maze",
  "evacuation-simulator": "Evacuation simulator",
  "android-photo-manager": "Photo album app",
  "auction-master": "Auction Master",
  "edge-ai-benchmark": "Edge AI benchmark",
  "industrial-anomaly-detection": "Fault detection",
  "customer-churn": "Customer churn",
  studio: "Step into the studio",
};

/** Headings and text for each stop; camera positions live in world/stops.ts. */
const copy: Record<string, { title: string; text: string }> = {
  foothills: {
    title: "The foothills",
    text: "Chess rules and a phone app, both in Java. This is where I learned to take a problem apart.",
  },
  stadium: {
    title: "The way out",
    text: "A crowd leaving a stadium, and a robot lost in a maze. Both need a good route.",
  },
  "first-terrace": {
    title: "The first terrace",
    text: "Two systems with more moving parts: one for bidders, one for language models.",
  },
  studio: {
    title: "The studio",
    text: "Who I am, kept on one desk.",
  },
  greenlit: {
    title: "Greenlit cinema",
    text: "AI/ML Engineer Intern in 2026. I built the data pipeline for more than 40,000 films, and the service that helps creators judge an idea before they make it.",
  },
  "signal-ridge": {
    title: "Signal ridge",
    text: "Models that catch a problem early: a worn bearing, or a customer about to drift away.",
  },
  rutgers: {
    title: "Rutgers hall",
    text: "M.S. in Computer Science, December 2026, GPA 3.83, after a B.S. here in 2024. I also ran building operations on campus for almost three years.",
  },
  lighthouse: {
    title: "The summit",
    text: "You made it to the top. If you have a role in mind, I'd like to hear about it.",
  },
};

const reveal = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function MountainWorld() {
  const mode = useWorldMode();
  const router = useRouter();
  const lenis = useLenis();
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const wipe = useRef<HTMLDivElement>(null);
  const labels = useRef(new Map<LandmarkId, HTMLElement>());
  const engine = useRef<WorldEngine | null>(null);
  const busy = useRef(false);
  const opener = useRef<HTMLElement | null>(null);
  const [ready, setReady] = useState(false);
  const [inStudio, setInStudio] = useState(false);
  const [object, setObject] = useState<StudioObjectId | null>(null);

  const scrollToStop = useCallback(
    (id: string) => {
      const section = document.getElementById(id);
      if (!section) return;
      if (lenis) lenis.scrollTo(section, { duration: 1.4 });
      else section.scrollIntoView();
    },
    [lenis],
  );

  const selectObject = useCallback((id: StudioObjectId | null) => {
    const known = studioItems.some((item) => item.id === id) ? id : null;
    setObject(known);
    engine.current?.focusObject(known);
  }, []);

  const enterStudio = useCallback(async () => {
    const world = engine.current;
    if (!world || busy.current) return;
    busy.current = true;
    opener.current = document.activeElement as HTMLElement | null;
    lenis?.stop();
    world.approachStudio();
    await reveal(600);
    const { x, y } = world.studioOnScreen();
    await wipe.current?.animate(
      [{ clipPath: `circle(0% at ${x}% ${y}%)` }, { clipPath: `circle(150% at ${x}% ${y}%)` }],
      { duration: 520, easing: "cubic-bezier(0.77, 0, 0.175, 1)" },
    ).finished;
    world.enterStudio();
    setInStudio(true);
    busy.current = false;
  }, [lenis]);

  const leaveStudio = useCallback(async () => {
    const world = engine.current;
    if (!world || busy.current) return;
    busy.current = true;
    world.leaveStudio();
    setObject(null);
    setInStudio(false);
    await wipe.current?.animate(
      [{ clipPath: "circle(150% at 50% 50%)" }, { clipPath: "circle(0% at 50% 50%)" }],
      { duration: 500, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    ).finished;
    lenis?.start();
    opener.current?.focus({ preventScroll: true });
    busy.current = false;
  }, [lenis]);

  // The engine outlives renders, so it reads the newest handlers from here.
  const handlers = useRef({ onLandmark: (id: LandmarkId) => void id, onStudioObject: selectObject });
  useEffect(() => {
    handlers.current = {
      onStudioObject: selectObject,
      onLandmark: (id) => {
        if (id === "studio") void enterStudio();
        else if (project[id]) router.push(`/projects/${id}`);
        else scrollToStop(id);
      },
    };
  }, [enterStudio, router, scrollToStop, selectObject]);

  useEffect(() => {
    if (mode !== "3d") return;
    let cancelled = false;
    let world: WorldEngine | null = null;
    let prepared: Promise<void> | undefined;
    let tops: number[] = [];
    const measure = () => {
      tops = stops.map(({ id }) => {
        const section = document.getElementById(id);
        return section ? section.getBoundingClientRect().top + window.scrollY : 0;
      });
    };
    const readProgress = () => {
      const y = window.scrollY + 1;
      const next = tops.findIndex((top) => top > y);
      if (next === -1) return stops.length - 1;
      if (next === 0) return 0;
      return next - 1 + (y - tops[next - 1]) / (tops[next] - tops[next - 1]);
    };
    const sizes = new ResizeObserver(measure);
    const view = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) world?.start();
      else world?.stop();
    });

    import("@/world/engine")
      .then(async ({ WorldEngine }) => {
        await afterPaint();
        if (cancelled || !canvas.current || !root.current) return;
        measure();
        world = new WorldEngine({
          canvas: canvas.current,
          labels: labels.current,
          title: title.current,
          readProgress,
          onLandmark: (id) => handlers.current.onLandmark(id),
          onStudioObject: (id) => handlers.current.onStudioObject(id),
        });
        await (prepared = world.prepare());
        if (cancelled) return;
        engine.current = world;
        world.start();
        sizes.observe(root.current);
        view.observe(root.current);
        setReady(true);
      })
      .catch((error) => {
        console.error(error);
        if (!cancelled) reportWorldFailure();
      });

    return () => {
      cancelled = true;
      sizes.disconnect();
      view.disconnect();
      world?.stop();
      void Promise.allSettled([afterPaint(), prepared]).then(() => world?.dispose());
      engine.current = null;
      setReady(false);
    };
  }, [mode]);

  // While someone is in the studio, the page behind it is out of reach.
  useEffect(() => {
    if (!inStudio) return;
    const outside = document.querySelectorAll<HTMLElement>("[data-outside]");
    outside.forEach((node) => (node.inert = true));
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (object) selectObject(null);
      else void leaveStudio();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      outside.forEach((node) => (node.inert = false));
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [inStudio, leaveStudio, object, selectObject]);

  return (
    <div ref={root} className={styles.world} data-mode={mode} data-ready={ready} data-inside={inStudio}>
      <div className={styles.stage}>
        <h1 ref={title} className={styles.name}>
          Jenish Patel
        </h1>
        <Image
          src="/art/mountain.webp"
          alt=""
          width={1600}
          height={1200}
          priority
          className={styles.poster}
          sizes="(max-width: 760px) 100vw, 70vw"
        />
        <canvas key={mode} ref={canvas} className={styles.canvas} aria-hidden="true" />
        <div className={styles.labels} aria-hidden="true">
          {(Object.keys(labelText) as LandmarkId[]).map((id) => (
            <button
              key={id}
              type="button"
              tabIndex={-1}
              data-on="false"
              ref={(node) => {
                if (node) labels.current.set(id, node);
                else labels.current.delete(id);
              }}
              onClick={() => handlers.current.onLandmark(id)}
            >
              {labelText[id]}
            </button>
          ))}
        </div>
        <div ref={wipe} className={styles.wipe} />
        {inStudio && <StudioPanel selected={object} onSelect={selectObject} onLeave={leaveStudio} />}
      </div>

      <Altimeter onSelect={scrollToStop} />

      <div className={styles.route} data-outside>
        {stops.map((stop, i) => {
          if (i === 0)
            return (
              <section key={stop.id} id={stop.id} className={styles.start}>
                <p>
                  Software, data and AI engineer. Every place on this mountain is something I studied or built.
                </p>
                <div>
                  <Link href="/projects" className="btn">
                    See the projects
                  </Link>
                  <button type="button" className={`btn light ${styles.climb}`} onClick={() => scrollToStop(stops[1].id)}>
                    Start the climb
                  </button>
                </div>
              </section>
            );
          const { title: heading, text } = copy[stop.id];
          const linked = stop.labels.filter((id) => project[id]);
          return (
            <section key={stop.id} id={stop.id} className={styles.stop} data-card={stop.card}>
              <div className={styles.art} aria-hidden="true">
                {stop.labels.map((id) => (
                  <Image key={id} src={`/art/${id}.webp`} alt="" width={640} height={560} sizes="(max-width: 760px) 50vw, 300px" />
                ))}
              </div>
              <div className={styles.card}>
                <h2>{heading}</h2>
                <p>{text}</p>
                {linked.length > 0 && (
                  <ul>
                    {linked.map((id) => (
                      <li key={id}>
                        <Link href={`/projects/${id}`} className="link">
                          {project[id].title}
                        </Link>
                        <span>{project[id].short}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {stop.id === "studio" && (
                  <>
                    <button type="button" className={`btn ${styles.enter}`} onClick={enterStudio} disabled={!ready}>
                      Step inside
                    </button>
                    <dl className={styles.plainStudio}>
                      {studioItems.map((item) => (
                        <div key={item.id}>
                          <dt>{item.name}</dt>
                          <dd>{item.text}</dd>
                          {item.list?.map(([label, value]) => (
                            <dd key={label}>
                              {label}: {value}
                            </dd>
                          ))}
                        </div>
                      ))}
                    </dl>
                  </>
                )}
                {stop.id === "greenlit" && (
                  <a href="#experience" className="link">
                    Read what I built
                  </a>
                )}
                {stop.id === "lighthouse" && (
                  <div className={styles.actions}>
                    <a href="#contact" className="btn">
                      Say hello
                    </a>
                    <a href={site.resume} target="_blank" rel="noopener" className="link">
                      Resume
                    </a>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
