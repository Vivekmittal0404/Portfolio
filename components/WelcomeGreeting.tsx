"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import styles from "./WelcomeGreeting.module.css";

// Module-level flag resets on every browser page load / refresh and new visit,
// while preventing duplicate replays during client-side navigation in the same load.
let playedThisPageLoad = false;

type Stage = "idle" | "active" | "exiting" | "done";

type MotionVars = CSSProperties & {
  "--sx"?: string;
  "--sy"?: string;
  "--mx"?: string;
  "--my"?: string;
  "--ex"?: string;
  "--ey"?: string;
  "--fx"?: string;
  "--fy"?: string;
  "--r0"?: string;
  "--r1"?: string;
  "--r2"?: string;
  "--delay"?: string;
  "--dur"?: string;
};

export default function WelcomeGreeting() {
  const pathname = usePathname();
  const [stage, setStage] = useState<Stage>("idle");
  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);

  const clearScheduled = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    for (const timerId of timersRef.current) {
      window.clearTimeout(timerId);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (pathname !== "/") return;
    if (playedThisPageLoad) return;

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const holdMs = prefersReducedMotion ? 950 : 1550;

    // Defer slightly so React Strict Mode's dev unmount/remount cleans up
    // cleanly before marking this load as played.
    const markTimer = window.setTimeout(() => {
      playedThisPageLoad = true;
    }, 50);

    rafRef.current = window.requestAnimationFrame(() => {
      setStage("active");
    });

    const exitTimer = window.setTimeout(() => {
      setStage((current) => (current === "active" ? "exiting" : current));
    }, holdMs);

    const doneTimer = window.setTimeout(() => {
      setStage("done");
    }, holdMs + 340);

    timersRef.current.push(markTimer, exitTimer, doneTimer);

    return () => {
      clearScheduled();
    };
  }, [pathname, clearScheduled]);

  if (pathname !== "/" || stage === "idle" || stage === "done") {
    return null;
  }

  const stageClass =
    stage === "active"
      ? styles.stageActive
      : stage === "exiting"
        ? `${styles.stageActive} ${styles.stageExiting}`
        : "";

  return (
    <div className={`${styles.stage} ${stageClass}`} aria-hidden="true">
      <div className={styles.frame}>
        {/* LEFT CORNER CELEBRATION CLUSTER */}
        <div className={`${styles.corner} ${styles.cornerLeft}`}>
          {/* Sweeping Blue Ribbon with Curl */}
          <svg
            className={styles.piece}
            width="136"
            height="146"
            viewBox="0 0 138 148"
            fill="none"
            style={
              {
                left: "6%",
                bottom: "12%",
                "--sx": "-64px",
                "--sy": "70px",
                "--mx": "44px",
                "--my": "-136px",
                "--ex": "54px",
                "--ey": "-154px",
                "--fx": "60px",
                "--fy": "-168px",
                "--r0": "-24deg",
                "--r1": "6deg",
                "--r2": "14deg",
                "--delay": "0s",
                "--dur": "1.55s",
              } as MotionVars
            }
          >
            <path
              className={styles.ribbonPath}
              d="M18 134 C38 112, 32 76, 56 68 C74 62, 72 90, 56 92 C42 94, 46 66, 78 44 C98 30, 114 22, 126 14"
              stroke="#38bdf8"
              strokeWidth="11"
              strokeLinecap="round"
            />
          </svg>

          {/* Tall Coral-Orange Sweeping Streamer */}
          <svg
            className={styles.piece}
            width="112"
            height="164"
            viewBox="0 0 116 168"
            fill="none"
            style={
              {
                left: "22%",
                bottom: "8%",
                "--sx": "-46px",
                "--sy": "82px",
                "--mx": "64px",
                "--my": "-146px",
                "--ex": "74px",
                "--ey": "-164px",
                "--fx": "80px",
                "--fy": "-178px",
                "--r0": "-16deg",
                "--r1": "8deg",
                "--r2": "16deg",
                "--delay": "0.03s",
                "--dur": "1.6s",
              } as MotionVars
            }
          >
            <path
              className={styles.ribbonPath}
              d="M28 156 C52 114, 62 72, 38 14"
              stroke="#fb923c"
              strokeWidth="10"
              strokeLinecap="round"
            />
          </svg>

          {/* Golden-Yellow Bottom Arc Ribbon */}
          <svg
            className={styles.piece}
            width="120"
            height="82"
            viewBox="0 0 124 84"
            fill="none"
            style={
              {
                left: "2%",
                bottom: "4%",
                "--sx": "-58px",
                "--sy": "48px",
                "--mx": "32px",
                "--my": "-76px",
                "--ex": "42px",
                "--ey": "-90px",
                "--fx": "48px",
                "--fy": "-100px",
                "--r0": "-14deg",
                "--r1": "4deg",
                "--r2": "12deg",
                "--delay": "0.02s",
                "--dur": "1.5s",
              } as MotionVars
            }
          >
            <path
              className={styles.ribbonPath}
              d="M10 66 C42 46, 76 42, 110 56"
              stroke="#facc15"
              strokeWidth="12"
              strokeLinecap="round"
            />
          </svg>

          {/* White Accent Ribbon Curl */}
          <svg
            className={styles.piece}
            width="52"
            height="62"
            viewBox="0 0 54 64"
            fill="none"
            style={
              {
                left: "4%",
                bottom: "26%",
                "--sx": "-40px",
                "--sy": "54px",
                "--mx": "28px",
                "--my": "-126px",
                "--ex": "34px",
                "--ey": "-142px",
                "--fx": "38px",
                "--fy": "-154px",
                "--r0": "-20deg",
                "--r1": "18deg",
                "--r2": "28deg",
                "--delay": "0.06s",
                "--dur": "1.5s",
              } as MotionVars
            }
          >
            <path
              className={styles.ribbonPath}
              d="M16 10 L16 40 C16 50, 32 52, 40 44"
              stroke="#f8fafc"
              strokeWidth="9"
              strokeLinecap="round"
            />
          </svg>

          {/* Coral-Orange Rounded 5-Point Star */}
          <svg
            className={styles.piece}
            width="30"
            height="30"
            viewBox="0 0 32 32"
            style={
              {
                left: "10%",
                bottom: "30%",
                "--sx": "-38px",
                "--sy": "56px",
                "--mx": "36px",
                "--my": "-174px",
                "--ex": "44px",
                "--ey": "-192px",
                "--fx": "48px",
                "--fy": "-206px",
                "--r0": "-35deg",
                "--r1": "16deg",
                "--r2": "34deg",
                "--delay": "0.02s",
                "--dur": "1.55s",
              } as MotionVars
            }
          >
            <path
              className={styles.twinkle}
              d="M16 3 L19.8 10.7 L28.3 11.9 L22.1 17.9 L23.6 26.4 L16 22.4 L8.4 26.4 L9.9 17.9 L3.7 11.9 L12.2 10.7 Z"
              fill="#fb7185"
              stroke="#fb7185"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </svg>

          {/* Pink/Magenta 4-Point Cross Sparkle */}
          <svg
            className={styles.piece}
            width="28"
            height="28"
            viewBox="0 0 30 30"
            style={
              {
                left: "18%",
                bottom: "24%",
                "--sx": "-30px",
                "--sy": "46px",
                "--mx": "68px",
                "--my": "-140px",
                "--ex": "78px",
                "--ey": "-156px",
                "--fx": "84px",
                "--fy": "-168px",
                "--r0": "0deg",
                "--r1": "24deg",
                "--r2": "42deg",
                "--delay": "0.05s",
                "--dur": "1.5s",
              } as MotionVars
            }
          >
            <path
              className={styles.twinkle}
              d="M15 3 C16.6 10.2, 19.8 13.4, 27 15 C19.8 16.6, 16.6 19.8, 15 27 C13.4 19.8, 10.2 16.6, 3 15 C10.2 13.4, 13.4 10.2, 15 3 Z"
              fill="#ec4899"
              stroke="#ec4899"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>

          {/* Rounded Blue Square Confetti */}
          <svg
            className={styles.piece}
            width="22"
            height="22"
            viewBox="0 0 24 24"
            style={
              {
                left: "28%",
                bottom: "28%",
                "--sx": "-42px",
                "--sy": "60px",
                "--mx": "54px",
                "--my": "-184px",
                "--ex": "64px",
                "--ey": "-202px",
                "--fx": "70px",
                "--fy": "-214px",
                "--r0": "-20deg",
                "--r1": "28deg",
                "--r2": "52deg",
                "--delay": "0.07s",
                "--dur": "1.55s",
              } as MotionVars
            }
          >
            <rect x="3" y="3" width="18" height="18" rx="5" fill="#38bdf8" />
          </svg>

          {/* Secondary Small Orange Star */}
          <svg
            className={styles.piece}
            width="20"
            height="20"
            viewBox="0 0 32 32"
            style={
              {
                left: "36%",
                bottom: "32%",
                "--sx": "-52px",
                "--sy": "64px",
                "--mx": "68px",
                "--my": "-196px",
                "--ex": "78px",
                "--ey": "-214px",
                "--fx": "86px",
                "--fy": "-228px",
                "--r0": "15deg",
                "--r1": "-22deg",
                "--r2": "-40deg",
                "--delay": "0.09s",
                "--dur": "1.5s",
              } as MotionVars
            }
          >
            <path
              className={styles.twinkle}
              d="M16 3 L19.8 10.7 L28.3 11.9 L22.1 17.9 L23.6 26.4 L16 22.4 L8.4 26.4 L9.9 17.9 L3.7 11.9 L12.2 10.7 Z"
              fill="#fb923c"
              stroke="#fb923c"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </svg>

          {/* Golden Circle Dot */}
          <svg
            className={styles.piece}
            width="14"
            height="14"
            viewBox="0 0 14 14"
            style={
              {
                left: "40%",
                bottom: "18%",
                "--sx": "-48px",
                "--sy": "44px",
                "--mx": "86px",
                "--my": "-116px",
                "--ex": "98px",
                "--ey": "-130px",
                "--fx": "106px",
                "--fy": "-142px",
                "--delay": "0.08s",
                "--dur": "1.45s",
              } as MotionVars
            }
          >
            <circle cx="7" cy="7" r="6" fill="#facc15" />
          </svg>
        </div>

        {/* RIGHT CORNER CELEBRATION CLUSTER */}
        <div className={`${styles.corner} ${styles.cornerRight}`}>
          {/* Sweeping Coral-Orange S-Curve Ribbon */}
          <svg
            className={styles.piece}
            width="146"
            height="150"
            viewBox="0 0 148 152"
            fill="none"
            style={
              {
                right: "20%",
                bottom: "8%",
                "--sx": "60px",
                "--sy": "70px",
                "--mx": "-60px",
                "--my": "-132px",
                "--ex": "-72px",
                "--ey": "-150px",
                "--fx": "-78px",
                "--fy": "-164px",
                "--r0": "20deg",
                "--r1": "-8deg",
                "--r2": "-18deg",
                "--delay": "0.01s",
                "--dur": "1.55s",
              } as MotionVars
            }
          >
            <path
              className={styles.ribbonPath}
              d="M126 142 C132 102, 108 74, 72 56 C44 42, 28 28, 16 14"
              stroke="#fb923c"
              strokeWidth="11"
              strokeLinecap="round"
            />
          </svg>

          {/* Large Golden-Yellow Upper Arc Ribbon */}
          <svg
            className={styles.piece}
            width="138"
            height="164"
            viewBox="0 0 140 168"
            fill="none"
            style={
              {
                right: "12%",
                bottom: "14%",
                "--sx": "52px",
                "--sy": "76px",
                "--mx": "-48px",
                "--my": "-162px",
                "--ex": "-58px",
                "--ey": "-182px",
                "--fx": "-64px",
                "--fy": "-196px",
                "--r0": "16deg",
                "--r1": "-10deg",
                "--r2": "-20deg",
                "--delay": "0.04s",
                "--dur": "1.6s",
              } as MotionVars
            }
          >
            <path
              className={styles.ribbonPath}
              d="M112 152 C122 92, 92 36, 22 18"
              stroke="#facc15"
              strokeWidth="11"
              strokeLinecap="round"
            />
          </svg>

          {/* Vertical-ish Golden Bottom Ribbon */}
          <svg
            className={styles.piece}
            width="46"
            height="94"
            viewBox="0 0 48 96"
            fill="none"
            style={
              {
                right: "10%",
                bottom: "4%",
                "--sx": "40px",
                "--sy": "54px",
                "--mx": "-36px",
                "--my": "-80px",
                "--ex": "-44px",
                "--ey": "-94px",
                "--fx": "-50px",
                "--fy": "-106px",
                "--r0": "12deg",
                "--r1": "-6deg",
                "--r2": "-12deg",
                "--delay": "0.02s",
                "--dur": "1.5s",
              } as MotionVars
            }
          >
            <path
              className={styles.ribbonPath}
              d="M20 88 C24 62, 28 36, 32 10"
              stroke="#facc15"
              strokeWidth="12"
              strokeLinecap="round"
            />
          </svg>

          {/* Blue Hollow Ring / Loop */}
          <svg
            className={styles.piece}
            width="44"
            height="52"
            viewBox="0 0 46 54"
            fill="none"
            style={
              {
                right: "6%",
                bottom: "8%",
                "--sx": "44px",
                "--sy": "46px",
                "--mx": "-32px",
                "--my": "-92px",
                "--ex": "-40px",
                "--ey": "-108px",
                "--fx": "-46px",
                "--fy": "-122px",
                "--r0": "24deg",
                "--r1": "-14deg",
                "--r2": "-28deg",
                "--delay": "0.06s",
                "--dur": "1.55s",
              } as MotionVars
            }
          >
            <ellipse
              cx="23"
              cy="27"
              rx="13"
              ry="18"
              transform="rotate(-18 23 27)"
              stroke="#38bdf8"
              strokeWidth="10"
            />
          </svg>

          {/* White Curved Accent */}
          <svg
            className={styles.piece}
            width="40"
            height="50"
            viewBox="0 0 42 52"
            fill="none"
            style={
              {
                right: "24%",
                bottom: "26%",
                "--sx": "42px",
                "--sy": "56px",
                "--mx": "-44px",
                "--my": "-152px",
                "--ex": "-52px",
                "--ey": "-170px",
                "--fx": "-58px",
                "--fy": "-184px",
                "--r0": "15deg",
                "--r1": "-22deg",
                "--r2": "-36deg",
                "--delay": "0.07s",
                "--dur": "1.5s",
              } as MotionVars
            }
          >
            <path
              className={styles.ribbonPath}
              d="M12 42 C24 34, 28 22, 26 10"
              stroke="#f8fafc"
              strokeWidth="8"
              strokeLinecap="round"
            />
          </svg>

          {/* Coral-Orange Rounded 5-Point Star */}
          <svg
            className={styles.piece}
            width="28"
            height="28"
            viewBox="0 0 32 32"
            style={
              {
                right: "16%",
                bottom: "30%",
                "--sx": "38px",
                "--sy": "54px",
                "--mx": "-48px",
                "--my": "-170px",
                "--ex": "-58px",
                "--ey": "-188px",
                "--fx": "-64px",
                "--fy": "-202px",
                "--r0": "32deg",
                "--r1": "-18deg",
                "--r2": "-36deg",
                "--delay": "0.03s",
                "--dur": "1.55s",
              } as MotionVars
            }
          >
            <path
              className={styles.twinkle}
              d="M16 3 L19.8 10.7 L28.3 11.9 L22.1 17.9 L23.6 26.4 L16 22.4 L8.4 26.4 L9.9 17.9 L3.7 11.9 L12.2 10.7 Z"
              fill="#fb7185"
              stroke="#fb7185"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </svg>

          {/* Magenta/Pink 4-Point Cross Sparkle */}
          <svg
            className={styles.piece}
            width="24"
            height="24"
            viewBox="0 0 30 30"
            style={
              {
                right: "6%",
                bottom: "32%",
                "--sx": "34px",
                "--sy": "46px",
                "--mx": "-36px",
                "--my": "-156px",
                "--ex": "-44px",
                "--ey": "-174px",
                "--fx": "-50px",
                "--fy": "-186px",
                "--r0": "0deg",
                "--r1": "-26deg",
                "--r2": "-45deg",
                "--delay": "0.06s",
                "--dur": "1.5s",
              } as MotionVars
            }
          >
            <path
              className={styles.twinkle}
              d="M15 3 C16.6 10.2, 19.8 13.4, 27 15 C19.8 16.6, 16.6 19.8, 15 27 C13.4 19.8, 10.2 16.6, 3 15 C10.2 13.4, 13.4 10.2, 15 3 Z"
              fill="#ec4899"
              stroke="#ec4899"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>

          {/* Prominent Golden Circle */}
          <svg
            className={styles.piece}
            width="30"
            height="30"
            viewBox="0 0 32 32"
            style={
              {
                right: "4%",
                bottom: "18%",
                "--sx": "40px",
                "--sy": "48px",
                "--mx": "-38px",
                "--my": "-118px",
                "--ex": "-46px",
                "--ey": "-134px",
                "--fx": "-52px",
                "--fy": "-146px",
                "--delay": "0.05s",
                "--dur": "1.55s",
              } as MotionVars
            }
          >
            <circle cx="16" cy="16" r="14" fill="#facc15" />
          </svg>

          {/* Secondary Small Golden Circle */}
          <svg
            className={styles.piece}
            width="14"
            height="14"
            viewBox="0 0 14 14"
            style={
              {
                right: "18%",
                bottom: "16%",
                "--sx": "36px",
                "--sy": "42px",
                "--mx": "-70px",
                "--my": "-124px",
                "--ex": "-80px",
                "--ey": "-138px",
                "--fx": "-88px",
                "--fy": "-150px",
                "--delay": "0.09s",
                "--dur": "1.45s",
              } as MotionVars
            }
          >
            <circle cx="7" cy="7" r="6" fill="#facc15" />
          </svg>
        </div>
      </div>
    </div>
  );
}
