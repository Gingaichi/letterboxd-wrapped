import type { CSSProperties } from "react";

const ICONS: Record<string, string> = {
  contrarian: "M4 12h16M14 6l6 6-6 6M10 6L4 12l6 6",
  generous: "M12 19s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z",
  ruthless: "M6 6l12 12M18 6L6 18",
  fivestar: "M12 3l2.2 5.2L20 9l-4 3.8.9 5.7L12 16l-4.9 2.5.9-5.7L4 9l5.8-.8L12 3z",
  hater: "M8 9h.01M16 9h.01M8 16c1.2-1.5 2.5-2 4-2s2.8.5 4 2",
  addict: "M4 7h16v10H4zM8 7v10M12 7v10M16 7v10",
  repeater: "M5 12a7 7 0 0 1 12-5l1 2M19 12a7 7 0 0 1-12 5l-1-2M16 4v5h-5M8 20v-5h5",
  nightowl: "M16 13.5A6.5 6.5 0 0 1 8.2 6 6.5 6.5 0 1 0 16 13.5z",
  completionist: "M5 12.5l4.2 4.2L19 7",
  traveller: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM4 12h16M12 4c2.2 2.4 3.3 5.2 3.3 8S14.2 17.6 12 20c-2.2-2.4-3.3-5.2-3.3-8S9.8 6.4 12 4z",
  snob: "M4 14c2-5 4-7 8-7s6 2 8 7M8 14h8M9 10.2 12 8l3 2.2",
  horror: "M4 12s2.5-6 8-6 8 6 8 6-2.5 6-8 6-8-6-8-6zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  romantic: "M12 18s-6.5-3.8-6.5-8A3.5 3.5 0 0 1 12 8a3.5 3.5 0 0 1 6.5 2c0 4.2-6.5 8-6.5 8z",
  historian: "M8 18V8h8v10M6 18h12M10 8V5h4v3",
  auteur: "M5 18c2-1 3-4 3.2-7C9 7 11 5 14 5c2 3 1 7-1 9 2 .4 4 0 6 2",
  festival: "M12 16c-3 0-5-2-5-2s1.2-1 5-1 5 1 5 1-2 2-5 2zM7 14c0-4 2.2-8 5-8s5 4 5 8M5 16c1.5 2 4 3 7 3s5.5-1 7-3",
  franchise: "M8 8h5v5H8zM11 11h5v5h-5z",
  animation: "M12 4l1.2 4.2L17.5 9l-3.4 2.4.9 4.3L12 13.6 9 15.7l.9-4.3L6.5 9l4.3-.8L12 4z",
  documentary: "M4 8h10l2 2h4v8H4zM9 12h4",
  onehit: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v5M12 16.5v.5",
  oscar: "M12 4l1.4 3.2L17 8l-2.4 2.2.6 3.4L12 12.2 8.8 13.6l.6-3.4L7 8l3.6-.8L12 4zM9 16h6l-1 3H10z",
  obscure: "M12 7a4 4 0 0 1 4 4c0 2-2 3-2 5h-4c0-2-2-3-2-5a4 4 0 0 1 4-4zM10 17h4",
  mainstream: "M5 15V9l7-3v12l7-3V6",
  short: "M12 6v6l4 2M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z",
  sequel: "M7 7h8v8H7zM10 10h8v8h-8",
  international: "M5 8h14M5 12h14M5 16h14M8 6v12",
};

const LOOKS: Record<string, { shape: string; face: string; edge: string; ink: string }> = {
  contrarian: { shape: "shield", face: "linear-gradient(145deg,#f2c14d,#a15a12 55%,#f6d98a)", edge: "#6a3410", ink: "#2a1404" },
  generous: { shape: "disc", face: "linear-gradient(160deg,#ffe38a,#e2a320 50%,#fff1b8)", edge: "#8a5a10", ink: "#3a2204" },
  ruthless: { shape: "hex", face: "linear-gradient(160deg,#d7dee8,#6d7888 55%,#f4f7fb)", edge: "#2c3440", ink: "#141820" },
  fivestar: { shape: "seal", face: "linear-gradient(160deg,#fff4b0,#f0b429 48%,#fff8d2)", edge: "#9a6a10", ink: "#3d2504" },
  hater: { shape: "gem", face: "linear-gradient(160deg,#5c1a22,#1a0c10 60%,#a33a44)", edge: "#14080a", ink: "#f6d5d8" },
  addict: { shape: "ticket", face: "linear-gradient(160deg,#ffd27a,#e07a1a 55%,#ffe0a8)", edge: "#7a3c08", ink: "#2c1604" },
  repeater: { shape: "disc", face: "linear-gradient(160deg,#e7b07a,#a8642c 55%,#f3d2b0)", edge: "#5c3014", ink: "#2a1408" },
  nightowl: { shape: "shield", face: "linear-gradient(165deg,#9eb6e0,#24365c 58%,#d5e2f8)", edge: "#101828", ink: "#e8f0ff" },
  completionist: { shape: "hex", face: "linear-gradient(160deg,#f5f7fb,#9aa3b2 52%,#ffffff)", edge: "#3c4450", ink: "#1a1e26" },
  traveller: { shape: "disc", face: "linear-gradient(160deg,#b7f3e4,#1f8f86 55%,#e7fff8)", edge: "#0d4c48", ink: "#062826" },
  snob: { shape: "gem", face: "linear-gradient(160deg,#2a241c,#0e0c0a 55%,#c4a46a)", edge: "#1a140c", ink: "#f3e2bc" },
  horror: { shape: "shield", face: "linear-gradient(165deg,#ff8d8d,#8f1420 58%,#ffd0d0)", edge: "#4a0810", ink: "#2a060a" },
  romantic: { shape: "seal", face: "linear-gradient(160deg,#ffd0e4,#e45b8a 52%,#ffe4f0)", edge: "#8a2450", ink: "#3a1024" },
  historian: { shape: "shield", face: "linear-gradient(160deg,#e6d2b0,#8c6840 55%,#f6ead4)", edge: "#4a3018", ink: "#2a1a0c" },
  auteur: { shape: "hex", face: "linear-gradient(160deg,#d9c7a4,#5c4a32 55%,#f3e6cc)", edge: "#2c2218", ink: "#1c140c" },
  festival: { shape: "seal", face: "linear-gradient(160deg,#fff1a8,#d4a017 50%,#6f8f4e)", edge: "#3d4a22", ink: "#1c240c" },
  franchise: { shape: "ticket", face: "linear-gradient(160deg,#d5e6ff,#5b7cff 55%,#f4f7ff)", edge: "#24306a", ink: "#101428" },
  animation: { shape: "disc", face: "linear-gradient(160deg,#ffe29a,#ff7ab6 45%,#7ad7ff)", edge: "#6a2458", ink: "#241018" },
  documentary: { shape: "hex", face: "linear-gradient(160deg,#d7e2c8,#5f7348 55%,#f3f6ea)", edge: "#2c3a20", ink: "#16200e" },
  onehit: { shape: "gem", face: "linear-gradient(160deg,#f7e7c4,#c49a4a 55%,#fff6e0)", edge: "#6a4a18", ink: "#2c1e08" },
  oscar: { shape: "seal", face: "linear-gradient(160deg,#fff6c8,#e1b03a 42%,#8c6a22)", edge: "#4a320c", ink: "#241804" },
  obscure: { shape: "hex", face: "linear-gradient(160deg,#d9c8ee,#6a5088 55%,#f4eeff)", edge: "#2c203c", ink: "#160e22" },
  mainstream: { shape: "ticket", face: "linear-gradient(160deg,#ffb4b4,#d23a3a 55%,#ffe4e4)", edge: "#6a1414", ink: "#2a0808" },
  short: { shape: "disc", face: "linear-gradient(160deg,#d9ffe8,#3cba7a 55%,#f3fff7)", edge: "#14603a", ink: "#062816" },
  sequel: { shape: "shield", face: "linear-gradient(160deg,#c9dcff,#3d6ad4 55%,#eef3ff)", edge: "#1a306c", ink: "#0c1630" },
  international: { shape: "disc", face: "linear-gradient(160deg,#c8f0ff,#2a8fbf 50%,#f3fbff)", edge: "#0e4460", ink: "#062030" },
};

export default function CinephileMedal({
  id,
  featured = false,
}: {
  id: string;
  featured?: boolean;
}) {
  const look = LOOKS[id] ?? LOOKS.generous;
  const icon = ICONS[id] ?? ICONS.generous;

  return (
    <div className={`cine-stage ${featured ? "is-featured" : ""}`} style={{ "--medal-ink": look.ink } as CSSProperties}>
      <div
        className={`cine-medal shape-${look.shape}`}
        style={{ background: look.face, "--medal-edge": look.edge } as CSSProperties}
      >
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d={icon} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
