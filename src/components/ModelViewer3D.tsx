import { useEffect, useRef, useState, createElement } from "react";
import "@google/model-viewer";
import { RotateCw, RotateCcw, Sun, Moon, Maximize2, Minimize2, Box } from "lucide-react";

interface ModelViewerElement extends HTMLElement {
  resetTurntableRotation?: () => void;
  cameraOrbit: string;
  fieldOfView: string;
  exposure: number;
  autoRotate: boolean;
}

interface ModelViewer3DProps {
  src: string;
  poster?: string;
  alt?: string;
}

export default function ModelViewer3D({
  src,
  poster,
  alt = "Interactive 3D Model",
}: ModelViewer3DProps) {
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [studioLight, setStudioLight] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return;

    const handleProgress = (e: Event) => {
      const detail = (e as CustomEvent<{ totalProgress: number }>).detail;
      if (detail && typeof detail.totalProgress === "number") {
        setProgress(Math.round(detail.totalProgress * 100));
      }
    };

    const handleLoad = () => {
      setProgress(100);
      setIsLoaded(true);
    };

    el.addEventListener("progress", handleProgress);
    el.addEventListener("load", handleLoad);
    return () => {
      el.removeEventListener("progress", handleProgress);
      el.removeEventListener("load", handleLoad);
    };
  }, [src]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  const handleResetCamera = () => {
    const el = viewerRef.current;
    if (!el) return;
    el.cameraOrbit = "0deg 75deg 105%";
    el.fieldOfView = "auto";
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-gradient-to-b from-zinc-900/90 via-zinc-950 to-black overflow-hidden select-none group"
    >
      {/* Subtle 3D Grid Floor Backdrop */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.12) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {createElement("model-viewer", {
        ref: viewerRef,
        src,
        poster,
        alt,
        "camera-controls": true,
        "auto-rotate": autoRotate || undefined,
        "shadow-intensity": studioLight ? "1.1" : "1.8",
        "shadow-softness": "0.8",
        exposure: studioLight ? "1.05" : "0.75",
        "interaction-prompt": "auto",
        loading: "eager",
        "touch-action": "pan-y",
        style: { width: "100%", height: "100%", backgroundColor: "transparent" },
      })}

      {/* Loading Indicator */}
      {!isLoaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-20 pointer-events-none">
          <Box className="w-7 h-7 text-white/70 animate-pulse mb-3" />
          <div className="w-40 h-1 bg-white/15 rounded-full overflow-hidden">
            <div
              className="h-full bg-white transition-all duration-300"
              style={{ width: `${Math.max(10, progress)}%` }}
            />
          </div>
          <span className="mt-2 text-[10px] font-mono uppercase tracking-widest text-white/60">
            Loading 3D Mesh {progress > 0 ? `${progress}%` : ""}
          </span>
        </div>
      )}

      {/* Top Left Badge */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/15 pointer-events-none">
        <Box className="w-3.5 h-3.5 text-white/80" />
        <span className="text-[10px] font-mono uppercase tracking-widest text-white/85">
          Interactive 3D • Drag to Orbit
        </span>
      </div>

      {/* Bottom Control Bar */}
      <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 p-1.5 rounded-full bg-black/75 backdrop-blur-md border border-white/15">
        <button
          type="button"
          onClick={() => setAutoRotate((prev) => !prev)}
          title={autoRotate ? "Pause Auto-Rotate" : "Enable Auto-Rotate"}
          className={`p-2 rounded-full transition-colors ${
            autoRotate
              ? "bg-white text-black"
              : "text-white/70 hover:text-white hover:bg-white/10"
          }`}
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => setStudioLight((prev) => !prev)}
          title={studioLight ? "Switch to Moody Lighting" : "Switch to Studio Lighting"}
          className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
        >
          {studioLight ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          onClick={handleResetCamera}
          title="Reset Camera"
          className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}
