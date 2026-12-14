import type { CSSProperties } from "react";

export const midnightVars = {
  "--wrap-bg": "#061525",
  "--wrap-paper": "#0d2a48",
  "--wrap-ink": "#e9f7ff",
  "--wrap-accent": "#5ddec8",
  "--wrap-muted": "#e9f7ff99",
  "--wrap-font": "var(--font-geist-mono), ui-monospace, monospace",
  background: "#061525",
  color: "#e9f7ff",
} as CSSProperties;

const grain = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)" opacity="0.55"/></svg>`
)}")`;

const poke = (x: string, y: string, color: string, reach: string) =>
  `radial-gradient(ellipse at ${x} ${y}, ${color} 0%, transparent ${reach})`;

const look = (name: string, image: string, chapterSizes: string[]) => `
.story-beat[data-look="${name}"],
.story-beat[data-look="${name}"] main,
.story-beat[data-look="${name}"] .story-placeholder {
  background-color: #061525 !important;
  background-image: ${grain}, ${image} !important;
  background-size: 180px 180px, ${chapterSizes.join(", ")} !important;
  background-repeat: repeat, ${chapterSizes.map((size) => (size === "auto" ? "no-repeat" : "repeat")).join(", ")} !important;
}
`;

export const LANDING_LOOK_CSS = `
.landing-look {
  background-color: #061525 !important;
  background-image: ${grain},
    ${poke("108%", "12%", "rgba(255, 126, 16, 0.9)", "36%")},
    ${poke("-10%", "78%", "rgba(220, 28, 36, 0.86)", "40%")},
    ${poke("24%", "112%", "rgba(16, 176, 62, 0.82)", "42%")},
    radial-gradient(ellipse at 50% 0%, #12324c 0%, #061525 72%) !important;
  background-size: 180px 180px, auto, auto, auto, auto !important;
  background-repeat: repeat, no-repeat, no-repeat, no-repeat, no-repeat !important;
}
`;

export const WRAPPED_LOOK_CSS = `
.story-scroll main,
.story-scroll main * {
  color: var(--wrap-ink) !important;
  font-family: var(--wrap-font) !important;
  border-color: color-mix(in srgb, var(--wrap-ink) 32%, transparent) !important;
}
.story-scroll main [class*="bg-"] {
  background-color: var(--wrap-paper) !important;
  background-image: none !important;
}
.story-scroll .story-placeholder,
.story-scroll .story-placeholder * {
  color: var(--wrap-muted) !important;
  font-family: var(--wrap-font) !important;
}
.story-dots span {
  border-color: var(--wrap-ink) !important;
  background: transparent !important;
}
.story-dots span[data-on="true"] {
  background: var(--wrap-ink) !important;
}
.story-beat {
  position: relative;
}
.story-beat[data-look="credits"],
.story-beat[data-look="credits"] main,
.story-beat[data-look="credits"] .story-placeholder {
  background-color: #000 !important;
  background-image: none !important;
}
.story-beat[data-look="credits"] main,
.story-beat[data-look="credits"] main * {
  color: #fff !important;
  font-family: "Times New Roman", Times, serif !important;
  text-transform: uppercase !important;
}
.story-beat[data-look="credits"]:has(main[data-credits="tarantino"]),
.story-beat[data-look="credits"] main[data-credits="tarantino"] {
  background-color: #ffe14a !important;
  background-image: none !important;
  box-sizing: border-box !important;
}
.story-beat[data-look="credits"] main[data-credits="tarantino"] {
  border: 14px solid #e10600 !important;
}
.story-beat[data-look="credits"] main[data-credits="tarantino"],
.story-beat[data-look="credits"] main[data-credits="tarantino"] * {
  color: #1a1200 !important;
  font-family: "Times New Roman", Times, serif !important;
  text-transform: uppercase !important;
}
.story-beat[data-look="credits"] main[data-credits="nolan"],
.story-beat[data-look="credits"] main[data-credits="nolan"] * {
  color: #9fd4ff !important;
  font-family: Arial, Helvetica, sans-serif !important;
  text-transform: uppercase !important;
}
.story-beat[data-look="credits"]:has(main[data-credits="gerwig"]),
.story-beat[data-look="credits"] main[data-credits="gerwig"] {
  background-color: #ffd0e4 !important;
  background-image: none !important;
}
.story-beat[data-look="credits"] main[data-credits="gerwig"],
.story-beat[data-look="credits"] main[data-credits="gerwig"] * {
  color: #3a1424 !important;
  font-family: "Times New Roman", Times, serif !important;
  text-transform: uppercase !important;
}
.story-beat[data-look="credits"] main[data-credits="fincher"],
.story-beat[data-look="credits"] main[data-credits="fincher"] * {
  color: #fff !important;
  font-family: var(--font-doodle), "Delicious Handrawn", cursive !important;
  text-transform: lowercase !important;
}
${look(
  "films",
  `${poke("78%", "112%", "rgba(255, 122, 12, 0.9)", "40%")},
   ${poke("-8%", "64%", "rgba(220, 28, 36, 0.9)", "48%")},
   ${poke("94%", "4%", "rgba(0, 196, 52, 0.95)", "34%")},
   radial-gradient(ellipse at 50% 0%, #1a6a78 0%, #0a3044 42%, #061525 72%)`,
  ["auto", "auto", "auto", "auto"]
)}
${look(
  "directors",
  `${poke("108%", "76%", "rgba(255, 126, 16, 0.9)", "40%")},
   ${poke("-12%", "28%", "rgba(220, 28, 36, 0.86)", "38%")},
   ${poke("20%", "112%", "rgba(16, 176, 62, 0.82)", "42%")},
   linear-gradient(165deg, #07182c 0%, #0c3148 50%, #061525 100%)`,
  ["auto", "auto", "auto", "auto"]
)}
${look(
  "continents",
  `${poke("-8%", "18%", "rgba(255, 126, 16, 0.88)", "36%")},
   ${poke("110%", "70%", "rgba(220, 28, 36, 0.84)", "40%")},
   ${poke("40%", "112%", "rgba(16, 176, 62, 0.8)", "42%")},
   linear-gradient(200deg, #082033 0%, #061525 55%, #0d3a48 100%)`,
  ["auto", "auto", "auto", "auto"]
)}
${look(
  "badges",
  `${poke("12%", "-10%", "rgba(255, 196, 64, 0.9)", "38%")},
   ${poke("112%", "36%", "rgba(220, 28, 36, 0.82)", "34%")},
   ${poke("-8%", "84%", "rgba(16, 176, 62, 0.78)", "40%")},
   radial-gradient(ellipse at 50% 0%, #12324c 0%, #061525 70%)`,
  ["auto", "auto", "auto", "auto"]
)}
${look(
  "age",
  `${poke("18%", "-12%", "rgba(20, 184, 78, 0.84)", "44%")},
   ${poke("-10%", "92%", "rgba(214, 36, 42, 0.8)", "36%")},
   repeating-linear-gradient(-18deg, transparent 0 10px, rgba(93,222,200,0.08) 10px 11px),
   linear-gradient(135deg, #07182e 0%, #0e4a52 52%, #061525 100%)`,
  ["auto", "auto", "auto", "auto"]
)}
${look(
  "era",
  `${poke("-12%", "42%", "rgba(255, 132, 20, 0.88)", "38%")},
   ${poke("112%", "22%", "rgba(226, 32, 40, 0.86)", "42%")},
   ${poke("6%", "108%", "rgba(12, 168, 70, 0.8)", "46%")},
   repeating-linear-gradient(180deg, transparent 0 28px, rgba(233,247,255,0.07) 28px 29px),
   linear-gradient(180deg, #061525 0%, #12324f 28%, #061525 52%, #0c4550 78%, #061525 100%)`,
  ["auto", "auto", "auto", "auto", "auto"]
)}
${look(
  "ratings",
  `${poke("50%", "112%", "rgba(214, 24, 36, 0.78)", "40%")},
   ${poke("-14%", "30%", "rgba(18, 170, 64, 0.84)", "38%")},
   repeating-radial-gradient(circle at 50% 45%, transparent 0 46px, rgba(93,222,200,0.13) 47px 48px),
   radial-gradient(circle at 50% 45%, #14556a 0%, #082033 58%, #061525 78%)`,
  ["auto", "auto", "auto", "auto"]
)}
${look(
  "releases",
  `${poke("46%", "-14%", "rgba(255, 118, 8, 0.86)", "36%")},
   ${poke("92%", "78%", "rgba(220, 30, 38, 0.88)", "44%")},
   ${poke("-6%", "8%", "rgba(22, 182, 74, 0.8)", "36%")},
   repeating-linear-gradient(45deg, transparent 0 12px, rgba(233,247,255,0.05) 12px 13px),
   repeating-linear-gradient(-45deg, transparent 0 12px, rgba(93,222,200,0.05) 12px 13px),
   linear-gradient(160deg, #082033 0%, #061525 46%, #0d4a52 100%)`,
  ["auto", "auto", "auto", "auto", "auto", "auto"]
)}
${look(
  "people",
  `${poke("116%", "70%", "rgba(210, 22, 34, 0.82)", "42%")},
   ${poke("8%", "-8%", "rgba(14, 164, 68, 0.78)", "34%")},
   radial-gradient(rgba(233,247,255,0.55) 1px, transparent 1.2px),
   radial-gradient(circle at 18% 78%, rgba(93,222,200,0.38), transparent 42%),
   radial-gradient(circle at 82% 18%, rgba(233,247,255,0.2), transparent 36%),
   linear-gradient(180deg, #061525, #071a2e)`,
  ["auto", "auto", "18px 18px", "auto", "auto", "auto"]
)}
${look(
  "rewatches",
  `${poke("108%", "6%", "rgba(255, 140, 24, 0.9)", "36%")},
   ${poke("-12%", "18%", "rgba(18, 176, 66, 0.86)", "46%")},
   ${poke("104%", "86%", "rgba(222, 26, 36, 0.8)", "38%")},
   repeating-linear-gradient(-32deg, transparent 0 14px, rgba(93,222,200,0.1) 14px 16px, transparent 16px 30px),
   linear-gradient(90deg, #061525 0%, #0e4158 50%, #061525 100%)`,
  ["auto", "auto", "auto", "auto", "auto"]
)}
${look(
  "changed",
  `${poke("40%", "-14%", "rgba(224, 34, 42, 0.84)", "40%")},
   ${poke("112%", "48%", "rgba(16, 168, 62, 0.8)", "36%")},
   repeating-linear-gradient(90deg, transparent 0 16px, rgba(233,247,255,0.06) 16px 17px),
   linear-gradient(90deg, #041018 0%, #0a3048 46%, #156068 54%, #061525 100%)`,
  ["auto", "auto", "auto", "auto"]
)}
${look(
  "ticket",
  `${poke("22%", "-12%", "rgba(255, 126, 16, 0.88)", "38%")},
   ${poke("-8%", "72%", "rgba(14, 170, 60, 0.82)", "42%")},
   ${poke("88%", "108%", "rgba(216, 28, 36, 0.86)", "46%")},
   radial-gradient(rgba(233,247,255,0.2) 0.8px, transparent 0.9px),
   linear-gradient(180deg, #10283f 0%, #061525 38%, #0d2a48 100%)`,
  ["auto", "auto", "auto", "12px 12px", "auto"]
)}
${look(
  "end",
  `${poke("8%", "-8%", "rgba(255, 126, 16, 0.88)", "34%")},
   ${poke("110%", "30%", "rgba(220, 28, 36, 0.84)", "40%")},
   ${poke("-6%", "88%", "rgba(16, 176, 62, 0.82)", "42%")},
   radial-gradient(ellipse at 50% 0%, #12324c 0%, #061525 68%)`,
  ["auto", "auto", "auto", "auto"]
)}
.story-scroll .year-ticket,
.story-scroll .year-ticket * {
  color: #111111 !important;
  border-color: rgba(17, 17, 17, 0.2) !important;
}
.story-scroll .year-ticket .year-ticket-side,
.story-scroll .year-ticket .year-ticket-side * {
  color: #f7f4ee !important;
  border-color: rgba(247, 244, 238, 0.24) !important;
}
.story-scroll .retro-ticket,
.story-scroll .retro-ticket * {
  color: #1c140c !important;
  font-family: "Times New Roman", Times, serif !important;
  border-color: #1c140c !important;
}
.story-scroll .retro-ticket {
  background-color: #f6f1e4 !important;
  background-image: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 3px,
    rgba(28, 20, 12, 0.045) 3px,
    rgba(28, 20, 12, 0.045) 4px
  ) !important;
  box-shadow: 0 0 0 1px #1c140c, 0 0 0 5px #f6f1e4, 0 0 0 6px #1c140c !important;
}
.story-scroll .retro-slip,
.story-scroll .retro-slip * {
  color: #1a1a1a !important;
  font-family: Georgia, "Times New Roman", serif !important;
  border-color: #1a1a1a !important;
}
.story-scroll .retro-slip {
  background-color: #fffdf8 !important;
  background-image: radial-gradient(rgba(26, 26, 26, 0.16) 0.6px, transparent 0.7px) !important;
  background-size: 4px 4px !important;
  box-shadow: 7px 7px 0 #161616 !important;
}
.story-scroll .retro-ticket .retro-ink,
.story-scroll .retro-slip .retro-ink {
  color: #c41212 !important;
}
.story-scroll .retro-slip .retro-banner {
  background-color: #161616 !important;
  background-image: none !important;
}
.story-scroll .retro-slip .retro-banner,
.story-scroll .retro-slip .retro-banner * {
  color: #fffdf8 !important;
}
@keyframes retro-twinkle {
  0%, 100% { opacity: 0; transform: scale(0.35) rotate(0deg); }
  40% { opacity: 1; transform: scale(1) rotate(18deg); }
  70% { opacity: 0.25; transform: scale(0.6) rotate(36deg); }
}
.retro-spark {
  position: absolute;
  z-index: 2;
  width: 8px;
  height: 8px;
  pointer-events: none;
  animation: retro-twinkle 2.6s ease-in-out infinite;
}
.retro-spark::before,
.retro-spark::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  background: #f3d78a;
  box-shadow: 0 0 6px 1px rgba(243, 215, 138, 0.85);
  transform: translate(-50%, -50%);
}
.retro-spark::before {
  width: 8px;
  height: 1.5px;
}
.retro-spark::after {
  width: 1.5px;
  height: 8px;
}
@media (max-width: 639px) {
  .story-scroll .retro-ticket {
    box-shadow: 0 0 0 1px #1c140c, 0 0 0 3px #f6f1e4, 0 0 0 4px #1c140c !important;
  }
  .story-scroll .retro-slip {
    box-shadow: 4px 4px 0 #161616 !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  .retro-spark {
    animation: none;
    opacity: 0.65;
  }
}
`;
