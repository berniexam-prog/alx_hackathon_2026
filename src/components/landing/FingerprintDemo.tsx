import { useEffect, useRef, useState } from "react";
import { FortMark } from "@/components/FortMark";
import { useApp } from "@/components/AppProvider";
import { workingCopyLuminance } from "@/lib/imageShieldPipeline";
import { candidateHash, compareHashes, MATCH_THRESHOLD, referenceHashes } from "@/lib/phash";

/**
 * Web only (D54): the front page's live privacy proof. It runs the app's own Image Shield code on
 * a photo picked in this browser and draws the 64-bit fingerprint as an 8 × 8 grid. The photo is
 * read through an in-memory canvas; it is never uploaded, logged or saved.
 */

type Photo = { preview: string; hash: string; references: string[] };
type Result = { photo: Photo; result: "blocked" | "allowed"; distance: number };
type Phase = "rest" | "reading" | "first" | "compared" | "error";

/** Two grids side by side fit the demo card at every width from 360 px. */
const GRID = 136;

const EMPTY = Array.from({ length: 8 }, () => "00000000");

function hashToRows(hash: string): string[] {
  const bits = hash
    .split("")
    .map((hex) => parseInt(hex, 16).toString(2).padStart(4, "0"))
    .join("");
  return Array.from({ length: 8 }, (_, row) => bits.slice(row * 8, row * 8 + 8));
}

async function readPhoto(file: File): Promise<{ photo: Photo; candidate: string }> {
  // The pipeline revokes the URL it is given. The preview gets its own, made only once reading worked.
  const gray = await workingCopyLuminance({ uri: URL.createObjectURL(file), width: 0, height: 0 });
  const candidate = candidateHash(gray);
  const preview = URL.createObjectURL(file);
  return { photo: { preview, hash: candidate, references: referenceHashes(gray) }, candidate };
}

export function FingerprintDemo() {
  const { colors } = useApp();
  const input = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<Phase>("rest");
  const [first, setFirst] = useState<Photo | null>(null);
  const [second, setSecond] = useState<Result | null>(null);
  const [failed, setFailed] = useState(false);
  const previews = useRef<string[]>([]);

  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const reset = () => {
    previews.current.forEach((url) => URL.revokeObjectURL(url));
    previews.current.length = 0;
    setFailed(false);
    setFirst(null);
    setSecond(null);
    setPhase("rest");
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    const comparing = first !== null;
    setPhase("reading");
    setFailed(false);
    try {
      const { photo, candidate } = await readPhoto(file);
      previews.current.push(photo.preview);
      if (comparing && first) {
        if (second) URL.revokeObjectURL(second.photo.preview);
        const { result, distance } = compareHashes(first.references, candidate);
        setSecond({ photo, result, distance });
        setPhase("compared");
      } else {
        setFirst(photo);
        setPhase("first");
      }
    } catch {
      setFailed(true);
      setPhase(comparing ? (second ? "compared" : "first") : "error");
    } finally {
      if (input.current) input.current.value = "";
    }
  };

  const pick = () => input.current?.click();

  return (
    <div className="demo" aria-live="polite">
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => onFile(event.currentTarget.files?.[0])}
      />
      <div className="demo-grids">
        <figure className="demo-figure">
          <div className="demo-grid">
            <FortMark
              size={GRID}
              bits={first ? hashToRows(first.hash) : EMPTY}
              color={colors.accent}
              emptyColor={colors.border}
            />
          </div>
          {first ? (
            <figcaption className="demo-caption">
              <img className="demo-thumb" src={first.preview} alt="Your first photo" />
              <span className="demo-hash">{first.hash.toUpperCase()}</span>
            </figcaption>
          ) : (
            <figcaption className="demo-waiting">64 dots, waiting for a photo</figcaption>
          )}
        </figure>
        {second && (
          <figure className="demo-figure">
            <div className="demo-grid">
              <FortMark
                size={GRID}
                bits={hashToRows(second.photo.hash)}
                color={second.result === "blocked" ? colors.danger : colors.muted}
                emptyColor={colors.border}
              />
            </div>
            <figcaption className="demo-caption">
              <img className="demo-thumb" src={second.photo.preview} alt="Your second photo" />
              <span className="demo-hash">{second.photo.hash.toUpperCase()}</span>
            </figcaption>
          </figure>
        )}
      </div>

      {failed && phase !== "error" && (
        <p className="demo-note demo-note-error">We couldn’t read that image. Try a JPG or PNG.</p>
      )}
      {phase === "rest" || phase === "error" ? (
        <>
          <h2 className="demo-title">Try Image Shield here</h2>
          <p className="demo-body">
            Pick a photo. Your browser turns it into a 64-dot fingerprint. The photo is not uploaded or saved.
          </p>
          {phase === "error" && (
            <p className="demo-note demo-note-error">We couldn’t read that image. Try a JPG or PNG.</p>
          )}
          <button type="button" className="button button-primary" onClick={pick}>
            Pick a photo
          </button>
        </>
      ) : phase === "reading" ? (
        <p className="demo-body">Reading the photo in this browser…</p>
      ) : phase === "first" ? (
        <>
          <p className="demo-note demo-note-safe">Read in this browser. Nothing uploaded, nothing saved.</p>
          <p className="demo-body">
            Now pick a copy of it (resized, cropped or screenshotted) or a different photo.
          </p>
          <div className="demo-actions">
            <button type="button" className="button button-primary" onClick={pick}>
              Pick a second photo
            </button>
            <button type="button" className="text-button" onClick={reset}>
              Start over
            </button>
          </div>
        </>
      ) : second ? (
        <>
          <p className={`demo-result ${second.result === "blocked" ? "is-match" : ""}`}>
            {second.result === "blocked"
              ? `Match. ${second.distance} of 64 dots differ, so a participating platform would block this upload.`
              : `No match. ${second.distance} of 64 dots differ, so this upload would go through.`}
          </p>
          <p className="demo-body demo-small">
            Photos match when {MATCH_THRESHOLD} or fewer dots differ. Neither photo left this browser.
          </p>
          <div className="demo-actions">
            <button type="button" className="button button-secondary" onClick={pick}>
              Try another copy
            </button>
            <button type="button" className="text-button" onClick={reset}>
              Start over
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
