import { appPath } from "@/lib/paths";

/* x and y in percent of the picture, and how big the glow is. */
type Light = [x: number, y: number, size?: number];
type Scene = { flames: Light[]; bulbs: Light[] };

/*
 * Where the candles, lanterns, bulbs and city windows are inside each picture,
 * so the light can really move there. Measured on the files in public/brand;
 * a new crop of a picture needs new numbers.
 */
const scenes: Record<
  "signature" | "venue-courtyard",
  { wide: Scene; tall: Scene; ratio: [wide: number, tall: number] }
> = {
  signature: {
    ratio: [1536 / 1024, 660 / 1024],
    wide: {
      flames: [
        [32.1, 47.2, 7],
        [33.4, 51.8, 9],
        [42.6, 52.7, 9],
        [51.1, 56.2, 10],
        [54.8, 56.6, 11],
        [24.6, 45.7, 6],
        [6.4, 12.2, 12],
        [28.5, 22.5, 9],
      ],
      bulbs: [
        [29.5, 5.9, 4],
        [34.2, 7, 4],
        [40, 6.5, 4.4],
        [46.8, 6.5, 4.4],
        [54, 5.6, 4.4],
        [63.1, 3.1, 4.4],
        [43, 22.8, 2.6],
        [46.9, 25.6, 2.6],
        [50, 26.5, 2.8],
        [57.4, 28],
        [60.2, 28.1],
        [60.5, 32],
        [63.2, 32.9],
        [64.7, 24.1],
        [67.8, 26.4],
        [68.2, 33],
        [71.7, 31.5],
        [73, 31],
        [71.1, 40.6],
        [61.7, 41.7],
        [75.3, 37.6],
        [77.5, 38],
        [79.8, 23],
        [81.8, 40.1],
        [83.3, 36.7],
        [83.3, 40.4],
        [88.9, 38],
        [90, 22.4],
        [94.4, 43.1],
      ],
    },
    tall: {
      flames: [
        [58.4, 46.9, 15],
        [61.2, 51.9, 18],
        [82.5, 52.9, 20],
        [39.9, 44.9, 12],
        [49.5, 22.7, 18],
        [51.5, 5.3, 12],
      ],
      bulbs: [
        [76.3, 6.6, 9],
        [92.3, 6.6, 9],
        [63, 7.1, 7],
        [69.5, 3.6, 6],
        [83.3, 22.8, 6],
        [92.4, 25.6, 6],
        [99, 26.5, 6],
      ],
    },
  },
  "venue-courtyard": {
    ratio: [1536 / 1024, 720 / 1080],
    wide: {
      flames: [
        [80.1, 21, 15],
        [27.7, 68, 7],
        [64.8, 59.6, 6],
        [84.5, 60.7, 5],
        [81.8, 67.6, 6],
        [87.1, 71.8, 6],
        [70.4, 62.2, 4],
      ],
      bulbs: [
        [75.1, 6, 5],
        [65.9, 12, 5],
        [52.9, 13.7, 5],
        [40.8, 13.8, 4],
        [46.4, 15.7, 5],
        [47.3, 18.8, 4],
        [55.3, 21.8, 5],
        [62, 23.1, 5],
        [67.4, 23.1, 4.4],
        [71.7, 23.1, 4],
        [65.4, 27.3, 4],
        [59.6, 29.7, 4],
        [54.3, 30.5, 4],
        [49.7, 29.8, 4],
        [44.7, 26.1, 4],
        [43.9, 31.1, 4],
        [37.1, 12.2, 4],
        [38.7, 14.1, 4],
        [40.7, 25.4, 4],
      ],
    },
    tall: {
      flames: [
        [80, 37.3, 24],
        [27.6, 57.9, 12],
        [65.7, 54.2, 9],
        [87, 59.7, 11],
      ],
      bulbs: [
        [47.3, 13.3, 7],
        [68.3, 18.1, 7],
        [86.1, 20.9, 7],
        [86.7, 27, 7],
        [75, 30.4, 6],
        [65.8, 33.1, 6],
        [52.8, 33.8, 6],
        [46.3, 34.8, 6],
        [55.3, 37.4, 6],
        [61.9, 38, 6],
        [67.4, 38.1, 5],
        [71.5, 38, 5],
        [59.6, 40.9, 5],
        [54.2, 41.3, 5],
        [49.7, 41.3, 5],
      ],
    },
  },
};

function Lights({ scene, className }: { scene: Scene; className: string }) {
  const at = ([x, y, s = 2.2]: Light, i: number, step: number) =>
    ({
      left: `${x}%`,
      top: `${y}%`,
      width: `${s}%`,
      "--at": `${-((i * step) % 7).toFixed(2)}s`,
      "--slow": `${(2.6 + ((i * 1.7) % 3.4)).toFixed(2)}s`,
    }) as React.CSSProperties;
  return (
    <span className={`k-lights ${className}`}>
      {scene.flames.map((l, i) => (
        <i key={`f${i}`} className="k-flame" style={at(l, i, 1.37)} />
      ))}
      {scene.bulbs.map((l, i) => (
        <i key={`b${i}`} className="k-bulb" style={at(l, i, 2.11)} />
      ))}
    </span>
  );
}

/* A night picture in which the candles flicker and the city lights twinkle. */
export function LivingPhoto({
  name,
  priority = false,
}: {
  name: keyof typeof scenes;
  priority?: boolean;
}) {
  const { wide, tall, ratio } = scenes[name];
  return (
    <div className="k-living" aria-hidden="true">
      <div
        className="k-stage"
        style={
          { "--wide": ratio[0], "--tall": ratio[1] } as React.CSSProperties
        }
      >
        <picture>
          <source
            media="(min-width: 700px)"
            srcSet={appPath(`/brand/hero-${name}-landscape.webp`)}
          />
          <img
            src={appPath(`/brand/hero-${name}-portrait.webp`)}
            alt=""
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
          />
        </picture>
        <Lights scene={wide} className="is-wide" />
        <Lights scene={tall} className="is-tall" />
      </div>
    </div>
  );
}

/* Gold dust rising through the light. */
export function GoldDust({ count = 18 }: { count?: number }) {
  return (
    <span className="k-dust" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={
            {
              left: `${(i * 37 + 11) % 100}%`,
              "--at": `${-((i * 2.3) % 14).toFixed(1)}s`,
              "--slow": `${(11 + ((i * 3.1) % 9)).toFixed(1)}s`,
              "--sway": `${((i % 5) - 2) * 26}px`,
              "--size": `${2 + (i % 3)}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}
