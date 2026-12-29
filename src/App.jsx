import { useState, useRef } from "react";

import Ladybug from "./components/Ladybug";
import ASCIIBackground from "./components/ASCIIBackground";
import Snowfall from "./components/Snowfall";
import BirthdayLetter from "./components/BirthdayLetter";
import Intro from "./components/Intro";
import "./styles/animations.css";

export default function App() {
  const [started, setStarted] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [sceneVisible, setSceneVisible] = useState(false);

  const audioRef = useRef(null);

  const startExperience = () => {
    const audio = audioRef.current;

    if (audio) {
      audio.play().catch((error) => {
        console.error("Music could not start:", error);
      });
    }

    setStarted(true);
  };

  return (
    <div className="birthday-experience">

      <audio
        ref={audioRef}
        src="/audio/birthday-music.mp3"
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