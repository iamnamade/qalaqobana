import { cn } from "@/lib/utils";

const stars = [
  "left-[7%] top-[18%] h-1 w-1 [animation-delay:0s]",
  "left-[12%] top-[34%] h-1.5 w-1.5 [animation-delay:0.8s]",
  "left-[22%] top-[14%] h-1 w-1 [animation-delay:1.3s]",
  "left-[33%] top-[26%] h-1.5 w-1.5 [animation-delay:2.1s]",
  "left-[46%] top-[16%] h-1 w-1 [animation-delay:2.8s]",
  "left-[58%] top-[24%] h-1.5 w-1.5 [animation-delay:1.7s]",
  "left-[69%] top-[12%] h-1 w-1 [animation-delay:0.4s]",
  "left-[78%] top-[31%] h-1.5 w-1.5 [animation-delay:2.4s]",
  "left-[88%] top-[20%] h-1 w-1 [animation-delay:1s]",
];

export function DecorativeCityBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(159,103,255,0.22),transparent_38%),linear-gradient(180deg,rgba(8,7,29,0)_0%,rgba(8,7,29,0.16)_40%,rgba(8,7,29,0.92)_100%)]" />

      {stars.map((starClassName) => (
        <span
          key={starClassName}
          className={cn(
            "absolute rounded-full bg-white/80 shadow-[0_0_20px_rgba(255,255,255,0.35)] motion-safe:animate-[twinkle_8s_ease-in-out_infinite]",
            starClassName,
          )}
        />
      ))}

      <div className="absolute left-[6%] top-[16%] h-16 w-28 rounded-full bg-white/6 blur-3xl motion-safe:animate-[drift_18s_ease-in-out_infinite]" />
      <div className="absolute right-[8%] top-[12%] h-16 w-32 rounded-full bg-primary/12 blur-3xl motion-safe:animate-[drift_22s_ease-in-out_infinite]" />
      <div className="absolute left-[18%] top-[24%] h-10 w-24 rounded-full border border-white/5 bg-white/3 blur-md" />
      <div className="absolute right-[18%] top-[28%] h-12 w-28 rounded-full border border-white/5 bg-white/3 blur-md" />

      <div className="absolute inset-x-0 bottom-0 h-[58%]">
        <svg
          className="h-full w-full text-[#110c33]"
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient id="city-back" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1c1452" />
              <stop offset="100%" stopColor="#0d0b2b" />
            </linearGradient>
            <linearGradient id="city-front" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#25186a" />
              <stop offset="100%" stopColor="#100c31" />
            </linearGradient>
            <linearGradient id="tower-glow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#cf61ff" />
              <stop offset="100%" stopColor="#5a1bc7" />
            </linearGradient>
          </defs>

          <path
            d="M0 322C93 288 183 292 278 312C349 327 442 356 550 344C651 332 747 274 866 266C997 257 1104 309 1220 328C1287 339 1363 341 1440 318V520H0Z"
            fill="url(#city-back)"
            opacity="0.92"
          />
          <path
            d="M0 388L60 380L80 264H118L132 392H170L188 334H214L222 392H258L274 308H310L324 392H366L382 288H412L425 392H470L485 342H519L533 392H585L602 318H640L652 392H1024L1042 340H1070L1084 392H1148L1166 290H1202L1218 392H1268L1282 328H1322L1338 392H1372L1390 304H1432L1440 392V520H0Z"
            fill="url(#city-front)"
          />
          <path
            d="M1165 392L1180 214L1171 170L1188 170L1180 136L1196 136L1192 116L1204 116L1201 86L1210 86L1220 214L1236 392Z"
            fill="#22135b"
          />
          <path
            d="M1191 86H1203L1200 54H1195L1191 86Z"
            fill="url(#tower-glow)"
          />
          <path
            d="M1188 170H1204L1200 116H1192L1188 170Z"
            fill="url(#tower-glow)"
          />
          <path d="M1181 214H1219L1221 262H1179Z" fill="url(#tower-glow)" />
          <path d="M1176 262H1224L1230 392H1170Z" fill="#1a0f46" />

          <g fill="#ffcf63" opacity="0.78">
            <rect x="86" y="292" width="8" height="12" rx="2" />
            <rect x="104" y="292" width="8" height="12" rx="2" />
            <rect x="90" y="320" width="8" height="12" rx="2" />
            <rect x="193" y="354" width="7" height="11" rx="2" />
            <rect x="279" y="334" width="8" height="12" rx="2" />
            <rect x="286" y="358" width="8" height="12" rx="2" />
            <rect x="392" y="316" width="8" height="12" rx="2" />
            <rect x="399" y="344" width="8" height="12" rx="2" />
            <rect x="496" y="360" width="8" height="12" rx="2" />
            <rect x="607" y="342" width="8" height="12" rx="2" />
            <rect x="618" y="368" width="8" height="12" rx="2" />
            <rect x="1049" y="356" width="8" height="12" rx="2" />
            <rect x="1157" y="306" width="8" height="12" rx="2" />
            <rect x="1276" y="348" width="8" height="12" rx="2" />
            <rect x="1400" y="330" width="8" height="12" rx="2" />
          </g>
        </svg>
      </div>
    </div>
  );
}
