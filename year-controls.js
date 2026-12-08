(() => {
  const slider = document.getElementById("year-slider");
  const yearLabel = document.getElementById("year-label");
  const playBtn = document.getElementById("play-toggle");

  if (!slider) return;

  let timer = null;
  const intervalMs = 300;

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
      }else setYear(max)
    }, intervalMs);
  }

  slider.addEventListener("input", (e) => {
    stopAnimation();
    setYear(e.target.value);
  });

  if (playBtn) {
    playBtn.addEventListener("click", toggleAnimation);
  }
  
  setYear(slider.value);
})();