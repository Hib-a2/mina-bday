import { useEffect, useRef, useState } from "react";

function BirthdayLetter() {
  const [visible, setVisible] = useState(false);
  const [shown, setShown] = useState(false);
  const [closedByUser, setClosedByUser] = useState(false);
  const [showCornerIcon, setShowCornerIcon] = useState(false);
  const closeTimerRef = useRef(0);
  const iconTimerRef = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(true);
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, [visible]);

  useEffect(() => {
    return () => {
      clearTimeout(closeTimerRef.current);
      clearTimeout(iconTimerRef.current);
    };
  }, []);

  const handleClose = () => {
    clearTimeout(closeTimerRef.current);
    clearTimeout(iconTimerRef.current);

    setShown(false);
    closeTimerRef.current = setTimeout(() => {
      setClosedByUser(true);
      iconTimerRef.current = setTimeout(() => {
        setShowCornerIcon(true);
      }, 220);
    }, 750);
  };

  const handleReopen = () => {
    clearTimeout(closeTimerRef.current);
    clearTimeout(iconTimerRef.current);

    setShowCornerIcon(false);
    setClosedByUser(false);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setShown(true);
      });
    });
  };

  if (!visible) return null;

  return (
    <>
      {!closedByUser && (
        <section
          className={`letter-overlay ${shown ? "letter-visible" : "letter-closing"}`}
          aria-hidden={!shown}
        >
          <div className="birthday-letter">
            <button
              type="button"
              className="letter-close"
              onClick={handleClose}
              aria-label="Close letter"
              title="Close letter"
            >
              ✗
            </button>

            <span className="letter-eyebrow letter-symbols-raw">
              ࣪˖ ִ⊱༒︎༻⊱༒︎༻⊱༒︎༻⊱༒︎༻.˚❅˚.༺༒︎⊰༺༒︎⊰༺༒︎⊰༺༒︎⊰ ࣪˖
            </span>

            <h1 className="letter-heading">
              Happy Birthday Mina࿐ 
            </h1>

            <div className="letter-eyebrow letter-symbols-raw">
              ꒷꒦︶꒷꒦︶ ๋꒷꒦︶꒷꒦︶꒷꒦︶꒷꒦︶꒷꒦︶꒷
            </div>
            <div className="letter-scroll">
              <p className="letter-message">
                There’s something really poetic about your birthday falling on
                the very last night of the year, like the year saved its best
                for last! 
                 {"\n\n"}
                I don’t even know where to start, but I hope this new
                chapter gives you everything that makes you feel truly happy.
{"\n\n"}
                The little things that turn an ordinary day into a good one, the
                dreams that finally find their way to you.
                {"\n\n"}
                Even on the heavy days remember that one bad day doesn't mean a
                bad life, that it's okay to take a break, to start over to
                figure things out slowly. May you always find a reason to smile,
                and if you can’t just mog and move on.
              {"\n\n"}  
               And please never lose
                those little things that make you YOU. Your energy and
                weirdness, i love whatever is wrong with you. Never feel the
                need to be less of yourself.
                {"\n\n"}
                Go experience all the beautiful things waiting for you this
                year. Surprise yourself, become someone you're even prouder of,
                and never stop chasing your dreams!
                 {"\n\n"}
                  Happy birthday niniie.
               Once
                again I'm really glad I get to have you in another year of my
                life.
              </p>

              <span className="letter-signature">With  love ꨄ︎</span>
            </div>
          </div>
        </section>
      )}

      <button
        type="button"
        className={`letter-reopen-btn ${showCornerIcon ? "is-visible" : ""}`}
        onClick={handleReopen}
        aria-label="Open letter"
        title="Open letter"
      >
        ✉
      </button>
    </>
  );
}

export default BirthdayLetter;
