// Photo gallery: numbered buttons, arrows, arrow keys and swipe.
// Neighbouring photos are fetched ahead of time so switching feels instant.
document.querySelectorAll(".gallery").forEach((gallery) => {
  const FADE = 350; // keep in step with ".main-photo img" in style.scss
  const photo = gallery.querySelector("#main-photo");
  const buttons = [...gallery.querySelectorAll(".photo-button")];
  if (!photo || buttons.length === 0) return;

  const sizes = "(max-width: 990px) 90vw, 860px";
  const loads = new Map();
  let current = 0;
  let request = 0;

  // Download and decode a photo once; later calls reuse the same promise.
  const load = (i) => {
    if (!loads.has(i)) {
      const { src, srcset } = buttons[i].dataset;
      const img = new Image();
      if (srcset) {
        img.sizes = sizes;
        img.srcset = srcset;
      }
      img.src = src;
      loads.set(i, img.decode().catch(() => {}).then(() => img));
    }
    return loads.get(i);
  };

  const wrap = (i) => (i + buttons.length) % buttons.length;
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const preloadNeighbours = () => {
    load(wrap(current + 1));
    load(wrap(current - 1));
  };

  const setPhoto = (i, usePlaceholder) => {
    const { src, srcset, width, height, placeholder } = buttons[i].dataset;
    if (Number(width)) {
      photo.width = width;
      photo.height = height;
    } else {
      photo.removeAttribute("width");
      photo.removeAttribute("height");
    }
    photo.style.backgroundImage = "none"; // would show through transparent photos
    photo.srcset = usePlaceholder ? "" : srcset;
    photo.src = usePlaceholder ? placeholder : src;
  };

  const show = async (i) => {
    if (i === current) return;
    const mine = ++request;
    current = i;
    buttons.forEach((b, n) => b.classList.toggle("active", n === i));

    const loading = load(i);
    let ready = false;
    loading.then(() => (ready = true));

    photo.classList.add("fade");
    await wait(FADE);
    if (mine !== request) return; // another photo was picked meanwhile

    // Still downloading: show the blurred preview rather than nothing.
    if (!ready && buttons[i].dataset.placeholder) {
      setPhoto(i, true);
      photo.classList.remove("fade");
    }
    await loading;
    if (mine !== request) return;
    setPhoto(i, false);
    photo.classList.remove("fade");
    preloadNeighbours();
  };

  const step = (by) => show(wrap(current + by));

  buttons.forEach((b, i) =>
    b.addEventListener("click", () => {
      show(i);
      b.blur();
    })
  );
  [["#prev-photo", -1], ["#next-photo", 1]].forEach(([id, by]) => {
    const arrow = gallery.querySelector(id);
    arrow.addEventListener("click", () => {
      step(by);
      arrow.blur();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  let start = null;
  photo.addEventListener("touchstart", (e) => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true });
  photo.addEventListener("touchend", (e) => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
    start = null;
  }, { passive: true });

  // Let the first photo finish before fetching the next ones.
  if (photo.complete) preloadNeighbours();
  else photo.addEventListener("load", preloadNeighbours, { once: true });
});
