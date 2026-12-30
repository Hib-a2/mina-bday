import { useState, useRef, useEffect, useCallback } from "react";

import Ladybug from "./components/Ladybug";
import ASCIIBackground from "./components/ASCIIBackground";
import Snowfall from "./components/Snowfall";
import BirthdayLetter from "./components/BirthdayLetter";
import Intro from "./components/Intro";
import "./styles/animations.css";

const AUDIO_SRC = "/audio/birthday-music.mp3";

export default function App() {
  const [started, setStarted] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [sceneVisible, setSceneVisible] = useState(false);
  const pausedByBackgroundRef = useRef(false);

  const audioRef = useRef(null);

  const playAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.src || !audio.src.endsWith(AUDIO_SRC)) {
      audio.src = AUDIO_SRC;
      audio.load();
    }

    audio.play().catch((error) => {
      console.error("Music could not start:", error);
    });
  }, []);

  const startExperience = () => {
    pausedByBackgroundRef.current = false;
    playAudio();
    setStarted(true);
  };

 useEffect(() => {
  const pauseAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;

    // Save the exact playback position
    const wasPlaying = !audio.paused;
    const savedTime = audio.currentTime;

    pausedByBackgroundRef.current = wasPlaying;

    // Pause and release the media session
    audio.pause();
    audio.removeAttribute("src");
    audio.load();

    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = "none";
    }

    // Keep the position for when we return
    audio.dataset.savedTime = String(savedTime);
  };

  const resumeAudio = async () => {
    const audio = audioRef.current;

    if (!audio || !pausedByBackgroundRef.current || !started) return;

    pausedByBackgroundRef.current = false;

    audio.src = AUDIO_SRC;
    audio.load();

    const savedTime = Number(audio.dataset.savedTime || 0);

    const restoreAndPlay = async () => {
      if (Number.isFinite(audio.duration)) {
        audio.currentTime = Math.min(savedTime, audio.duration);
      }

      try {
        await audio.play();
      } catch (error) {
        pausedByBackgroundRef.current = true;
        console.warn("Music needs interaction to resume:", error);
      }
    };

    if (audio.readyState >= 1) {
      await restoreAndPlay();
    } else {
      audio.addEventListener("loadedmetadata", restoreAndPlay, {
        once: true,
      });
    }
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState === "hidden") {
      pauseAudio();
    } else {
      resumeAudio();
    }
  };

  document.addEventListener("visibilitychange", handleVisibilityChange);

  return () => {
    document.removeEventListener("visibilitychange", handleVisibilityChange);
  };
}, [started]);
  return (
    <div className="birthday-experience">
      <audio
        ref={audioRef}
        src={AUDIO_SRC}
        loop
        preload="auto"
      />

      {!introDone && (
        <Intro
          name="Mina"
          onStart={startExperience}
          onExited={() => setIntroDone(true)}
        />
      )}

      {started && !sceneVisible && (
        <Ladybug
          duration={12}
          delay={0.8}
          onComplete={() => setSceneVisible(true)}
        />
      )}

      <ASCIIBackground visible={sceneVisible} />

      {sceneVisible && <Snowfall />}
      {sceneVisible && <BirthdayLetter />}
    </div>
  );
}