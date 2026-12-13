"use client";

import { FilesetResolver, HandLandmarker, type HandLandmarkerResult } from "@mediapipe/tasks-vision";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Dict, Locale } from "@/lib/i18n";
import { productName, type StoreProduct } from "@/lib/types";
import { Icon } from "./Icon";
import { Photo } from "./Photo";

const WASM_PATH = "/mediapipe/wasm";
const MODEL_PATH =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

function mediaSrc(src: string) {
  if (src.startsWith("photo-")) return `https://images.unsplash.com/${src}?auto=format&fit=crop&w=900&q=80`;
  return src;
}

type Status = "idle" | "loading" | "live" | "denied" | "unsupported";

export function VirtualTryOn({
  lang,
  t,
  product,
  catalog,
}: {
  lang: Locale;
  t: Dict;
  product: StoreProduct;
  catalog: StoreProduct[];
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bagRef = useRef<HTMLImageElement | null>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const rafRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const facingRef = useRef<"user" | "environment">("user");
  const productRef = useRef(product);
  const [status, setStatus] = useState<Status>("idle");
  const [hint, setHint] = useState("");
  const [current, setCurrent] = useState(product);
  productRef.current = current;
  const bags = catalog.filter((p) => p.try_on_enabled).slice(0, 10);

  const stopTracks = useCallback(() => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const stop = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    stopTracks();
    landmarkerRef.current?.close();
    landmarkerRef.current = null;
  }, [stopTracks]);

  useEffect(() => () => stop(), [stop]);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = mediaSrc(current.try_on_image || current.main_image);
    bagRef.current = img;
  }, [current]);

  const paint = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    if (video.readyState < 2) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    if (!w || !h) return;

    const mirror = facingRef.current === "user";
    ctx.save();
    if (mirror) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, w, h);
    ctx.restore();

    const landmarker = landmarkerRef.current;
    if (!landmarker) return;

    let result: HandLandmarkerResult | undefined;
    try {
      result = landmarker.detectForVideo(video, performance.now());
    } catch {
      return;
    }

    const hand = result.landmarks[0];
    const bag = bagRef.current;
    const cfg = productRef.current;
    if (!hand || !bag || !bag.complete || !bag.naturalWidth) return;

    const wrist = hand[0];
    const index = hand[5];
    const middle = hand[9];
    const pinky = hand[17];
    const mapX = (x: number) => (mirror ? 1 - x : x) * w;
    const mapY = (y: number) => y * h;
    const wx = mapX(wrist.x);
    const wy = mapY(wrist.y);
    const mx = mapX(middle.x);
    const my = mapY(middle.y);
    const span = Math.hypot(mapX(index.x) - mapX(pinky.x), mapY(index.y) - mapY(pinky.y));
    const angle = Math.atan2(my - wy, mx - wx) + (cfg.try_on_rotation * Math.PI) / 180;
    const size = Math.max(80, span * cfg.try_on_scale);
    const cx = wx + Math.cos(angle) * span * cfg.try_on_offset_x - Math.sin(angle) * span * cfg.try_on_offset_y;
    const cy = wy + Math.sin(angle) * span * cfg.try_on_offset_x + Math.cos(angle) * span * cfg.try_on_offset_y;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle + Math.PI / 2);
    const ratio = bag.naturalHeight / bag.naturalWidth;
    try {
      ctx.drawImage(bag, -size / 2, -size * ratio * 0.35, size, size * ratio);
    } catch {
      /* tainted / incomplete image */
    }
    ctx.restore();
  }, []);

  const loop = useCallback(() => {
    paint();
    rafRef.current = requestAnimationFrame(loop);
  }, [paint]);

  async function ensureLandmarker() {
    if (landmarkerRef.current) return;
    const files = await FilesetResolver.forVisionTasks(WASM_PATH);
    const options = {
      runningMode: "VIDEO" as const,
      numHands: 1,
      baseOptions: {
        modelAssetPath: MODEL_PATH,
        delegate: "GPU" as const,
      },
    };
    try {
      landmarkerRef.current = await HandLandmarker.createFromOptions(files, options);
    } catch {
      landmarkerRef.current = await HandLandmarker.createFromOptions(files, {
        ...options,
        baseOptions: { ...options.baseOptions, delegate: "CPU" },
      });
    }
  }

  async function start(facing: "user" | "environment" = facingRef.current) {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("unsupported");
      setHint(t["try.unsupported"]);
      return;
    }
    setStatus("loading");
    setHint(t["try.loading"]);
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    stopTracks();
    facingRef.current = facing;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: facing },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });
      streamRef.current = stream;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas) {
        setStatus("unsupported");
        return;
      }

      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;
      await video.play();

      const syncSize = () => {
        const vw = video.videoWidth || 720;
        const vh = video.videoHeight || 960;
        if (canvas.width !== vw || canvas.height !== vh) {
          canvas.width = vw;
          canvas.height = vh;
        }
      };
      syncSize();
      video.onloadedmetadata = syncSize;

      // Show camera immediately — do not wait for MediaPipe
      setStatus("live");
      setHint(t["try.hand"]);
      if (!rafRef.current) rafRef.current = requestAnimationFrame(loop);

      try {
        await ensureLandmarker();
        setHint(t["try.hand"]);
      } catch {
        setHint(lang === "ar" ? "الكاميرا تعمل، لكن تعذّر تحميل تتبّع اليد. أعيدي المحاولة." : "Caméra OK, suivi de la main indisponible. Réessayez.");
      }
    } catch (err) {
      stopTracks();
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setStatus("denied");
        setHint(t["try.denied"]);
      } else {
        setStatus("unsupported");
        setHint(t["try.unsupported"]);
      }
    }
  }

  return (
    <div className="relative min-h-[calc(100svh-5.25rem)] overflow-hidden bg-cocoa text-ivory">
      <span className="blob -start-16 top-16 size-56 bg-gold/25" aria-hidden="true" />
      <div className="wrap py-8 lg:py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="kicker">{t.slogan}</p>
            <h1 className="font-display mt-2 text-3xl">{t["hero.try"]} — {productName(current, lang)}</h1>
          </div>
          <a href={`/${lang}/product/${current.slug}`} className="btn btn-light min-h-10 px-4 text-xs">{t["try.exit"]}</a>
        </div>

        <div className="relative mx-auto max-w-lg overflow-hidden rounded-[1.75rem] bg-ink">
          {/* Keep video in the layout so mobile browsers keep decoding frames */}
          <video
            ref={videoRef}
            className="pointer-events-none absolute inset-0 size-full object-cover opacity-0"
            playsInline
            muted
            autoPlay
          />
          <canvas ref={canvasRef} className="aspect-[3/4] w-full bg-ink object-cover" />
          <div className="viewfinder pointer-events-none !absolute inset-6 text-ivory" />
          {status !== "live" && (
            <div className="absolute inset-0 grid place-items-center bg-cocoa/75 p-6 text-center">
              {status === "loading" && (
                <p className="flex items-center gap-2">
                  <Icon name="camera" /> {hint || t["try.loading"]}
                </p>
              )}
              {status === "idle" && (
                <div>
                  <Icon name="camera" className="mx-auto mb-4 size-10 text-gold" />
                  <p className="mb-6 max-w-sm text-sm text-ivory/85">{t["try.needcam"]}</p>
                  <button type="button" className="btn btn-light" onClick={() => start("user")}>
                    <Icon name="camera" /> {t["try.start"]}
                  </button>
                </div>
              )}
              {status === "denied" && (
                <div>
                  <p className="mb-6 max-w-sm text-sm">{hint || t["try.denied"]}</p>
                  <button type="button" className="btn btn-light" onClick={() => start("user")}>
                    {t["try.start"]}
                  </button>
                </div>
              )}
              {status === "unsupported" && (
                <div>
                  <p className="mb-6 max-w-sm text-sm">{hint || t["try.unsupported"]}</p>
                  <button type="button" className="btn btn-light" onClick={() => start("user")}>
                    {t["try.start"]}
                  </button>
                </div>
              )}
            </div>
          )}
          {status === "live" && (
            <p className="absolute start-4 top-4 rounded-full bg-cocoa/70 px-3 py-1 text-xs">{hint || t["try.hand"]}</p>
          )}
        </div>

        <div className="mx-auto mt-6 flex max-w-lg justify-center gap-3">
          <button
            type="button"
            className="btn btn-light min-h-10 px-4 text-xs"
            onClick={() => start(facingRef.current === "user" ? "environment" : "user")}
          >
            {t["try.flip"]}
          </button>
        </div>

        <ul className="mx-auto mt-8 flex max-w-lg gap-3 overflow-x-auto pb-4" aria-label={t["try.pick"]}>
          {bags.map((p) => (
            <li key={p.id} className="shrink-0">
              <button
                type="button"
                onClick={() => setCurrent(p)}
                aria-pressed={p.id === current.id}
                aria-label={productName(p, lang)}
                className="photo block size-16 rounded-full ring-offset-2 ring-offset-cocoa aria-pressed:ring-2 aria-pressed:ring-ivory"
              >
                <Photo src={p.main_image} alt="" sizes="64px" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
