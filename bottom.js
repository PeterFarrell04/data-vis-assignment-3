import { animationSpeed } from "./utils.js";

(() => {
  const slider = document.getElementById("year-slider");
  const yearLabel = document.getElementById("year-label");
  const playBtn = document.getElementById("play-toggle");
  const nudgeLeft = document.getElementById("nudge-left");
  const nudgeRight = document.getElementById("nudge-right");

  if (!slider) return;

  let timer = null;
  const intervalMs = animationSpeed*1.1;

  function setYear(year) {
    const numericYear = Number(year);
    slider.value = numericYear;
    if (yearLabel) yearLabel.textContent = numericYear;

    window.dispatchEvent(
      new CustomEvent("yearChange", {
        detail: { year: numericYear }
      })
    );
  }

  function stopAnimation() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
    if (playBtn) playBtn.textContent = "Play";
  }

  function toggleAnimation() {
    if (timer !== null) {
      stopAnimation();
      return;
    }

    if (playBtn) playBtn.textContent = "Pause";

    timer = setInterval(() => {
      const min = Number(slider.min);
      const max = Number(slider.max);
      const current = Number(slider.value);
      if (current < max) {
        setYear(current+1)
      }else {
        setYear(max)
        stopAnimation()
      }
    }, intervalMs);
  }

  function toggleNudge(amount) {
    console.log("nudge")
    const clamp = (val, min, max) => Math.min(Math.max(val, min), max)
    const min = Number(slider.min);
    const max = Number(slider.max);
    const next = Number(slider.value) + amount;
    setYear(clamp(next,min,max))
  }

  slider.addEventListener("input", (e) => {
    stopAnimation();
    setYear(e.target.value);
  });

  if (playBtn) {
    playBtn.addEventListener("click", toggleAnimation);
  }

  if (nudgeLeft) {
    nudgeLeft.addEventListener("click", () => toggleNudge(-1));
  }
  if (nudgeRight) {
    nudgeRight.addEventListener("click", () => toggleNudge(1));
  }
  
  setYear(slider.value);
})();