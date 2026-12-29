import { useEffect, useRef, useState } from "react";
import PixelCat from "./PixelCat";
import Snowfall from "./Snowfall";
import "../styles/intro.css";



// [left %, top %, size px, delay s, duration s]
const STARS = [
  [6, 10, 2, 0, 4], [14, 32, 3, 1.2, 5], [22, 8, 2, 2.1, 3.6],
  [31, 20, 2, 0.6, 4.8], [42, 6, 2, 1.8, 5.5], [58, 11, 3, 0.3, 4.2],
  [67, 5, 2, 2.6, 3.9], [76, 24, 2, 1.1, 5], [88, 9, 3, 0.8, 4.4],
  [93, 30, 2, 2.2, 3.7], [4, 58, 2, 1.5, 5.2], [10, 80, 3, 0.4, 4.6],
  [24, 90, 2, 2.4, 4], [86, 62, 2, 1.9, 4.9], [94, 84, 3, 0.9, 3.8],
  [72, 88, 2, 1.4, 5.1], [50, 93, 2, 2.8, 4.3],
];




/**
 * Props
 *  name      the name shown in the title
 *  onStart   called immediately on click (start the music here)
 *  onExited  called after the intro has faded out (remove it here)
 */
export default function Intro({ name = "Mina", onStart, onExited }) {
  const [leaving, setLeaving] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const begin = () => {
    if (leaving) return; // ignore double taps
    setLeaving(true);
    onStart?.();
    timer.current = setTimeout(() => onExited?.(), 1100);
  };

  return (
    <section className={`in-screen${leaving ? " is-leaving" : ""}`}>
      <div className="in-moon" aria-hidden="true" />

      <div className="in-stars" aria-hidden="true">
        {STARS.map(([l, t, s, d, dur], i) => (
          <span
            key={i}
            className="in-star"
            style={{ "--x": `${l}%`, "--y": `${t}%`, "--s": `${s}px`, "--d": `${d}s`, "--t": `${dur}s` }}
          />
        ))}
      </div>

      {/* Soft snow drifting gently in the intro background */}
      <div className="in-snow" aria-hidden="true">
        <Snowfall />
      </div>

     <div className="in-content">
        <p className="in-eyebrow in-rise" style={{ "--d": "0.3s" }}>
          december 31st. what a day
        </p>

        <h1 className="in-title in-rise" style={{ "--d": "0.7s" }}>
          <span className="in-name">{name}</span>{" "}
          <span className="in-title-rest">you're here!</span>
          <em className="in-script">It&rsquo;s snowing...</em>
        </h1>

        <p className="in-sub in-rise" style={{ "--d": "1.1s" }}>
          The calendar has one last name to celebrate
        </p>

        <div className="in-cta in-rise" style={{ "--d": "1.5s" }}>
          <div className="in-cat-wrap">
            <PixelCat />
          </div>
          <button type="button" className="in-button" onClick={begin}>
            <span>Meow !</span>
           
          </button>
        </div>

        <p className="in-hint in-rise" style={{ "--d": "2.1s" }}>
          best with sound on &#9834;
        </p>
      </div>
    </section>
  );
}