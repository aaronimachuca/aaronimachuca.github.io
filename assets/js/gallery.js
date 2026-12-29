// Photo gallery: numbered buttons, arrows, arrow keys and swipe.
// Neighbouring photos are fetched ahead of time so switching feels instant.
document.querySelectorAll(".gallery").forEach((gallery) => {
  const FADE = 350; // milliseconds for the old photo to fade out and the new one in
  const OVERLAP = 100; // how long before the end of one the other begins
  const frame = gallery.querySelector(".photo-frame");
  const first = gallery.querySelector("#main-photo");
  const buttons = [...gallery.querySelectorAll(".photo-button")];
  if (!frame || !first || buttons.length === 0) return;

  const photos = new Map([[0, first]]);
  let current = 0; // the photo that was asked for
  let shown = first; // the photo on the page
  let motion = null;
  let request = 0;

  const wrap = (i) => (i + buttons.length) % buttons.length;
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const ready = (img) => img.decode().catch(() => {});

  const makePhoto = (i, preview) => {
    const { src, srcset, width, height, placeholder } = buttons[i].dataset;
    const img = new Image();
    img.id = "main-photo";
    img.alt = "";
    if (Number(width)) {
      img.width = width;
      img.height = height;
    }
    if (preview) {
      img.src = placeholder;
    } else {
      if (srcset) {
        img.sizes = first.sizes;
        img.srcset = srcset;
      }
      img.src = src;
    }
    return img;
  };

  const load = (i) => {
    if (!photos.has(i)) photos.set(i, makePhoto(i));
    return ready(photos.get(i)).then(() => photos.get(i));
  };
  const preloadNeighbours = () => {
    load(wrap(current + 1));
    load(wrap(current - 1));
  };

  // Puts `next` on the page in place of the current photo.
  const swap = (next, fadeOut) => {
    motion?.finish();
    const old = shown;
    const before = pageMotion.frameHeight();
    const oldHeight = old.getBoundingClientRect().height;
    let after, newHeight, room;

    // The old photo stays on top while it fades; the space is held open for the
    // taller of the two until the end.
    pageMotion.keepScroll(() => {
      old.replaceWith(next);
      shown = next;
      after = pageMotion.frameHeight();
      room = pageMotion.scrollRoom();
      newHeight = next.getBoundingClientRect().height;
      old.classList.add("is-leaving");
      old.removeAttribute("id");
      frame.appendChild(old);
      frame.style.height = Math.max(oldHeight, newHeight) + "px";
    });

    const duration = pageMotion.reduced.matches ? 0 : fadeOut ? 2 * FADE - OVERLAP : FADE;
    const page = pageMotion.play({ after: frame, from: before, to: after, room, duration });
    const fade = (img, opacity, delay) =>
      img.animate({ opacity }, { duration: duration && FADE, delay: duration && delay, easing: "ease", fill: "both" });
    const fades = [fade(old, [1, 0], 0), fade(next, [0, 1], fadeOut ? FADE - OVERLAP : 0)];

    const finish = () => {
      if (motion?.finish !== finish) return;
      motion = null;
      page.clear();
      fades.forEach((a) => a.cancel());
      old.remove();
      old.classList.remove("is-leaving");
      frame.style.height = "";
    };
    motion = { finish };
    return Promise.all(fades.map((a) => a.finished)).then(finish, () => {});
  };

  const show = async (i) => {
    if (i === current) return;
    const mine = ++request;
    current = i;
    buttons.forEach((b, n) => b.classList.toggle("active", n === i));

    const loading = load(i);
    const quick = await Promise.race([loading, wait(150)]);
    if (mine !== request) return; // another photo was picked meanwhile

    // Still downloading: show the blurred preview rather than nothing.
    if (!quick && buttons[i].dataset.placeholder) {
      const preview = makePhoto(i, true);
      await ready(preview);
      if (mine !== request) return;
      const previewShown = swap(preview, true);
      await Promise.all([loading, previewShown]);
      if (mine !== request) return;
      swap(photos.get(i), false);
    } else {
      await loading;
      if (mine !== request) return;
      swap(photos.get(i), true);
    }
    photos.get(i).id = "main-photo";
    preloadNeighbours();
    sharpen();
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
  frame.addEventListener("touchstart", (e) => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true });
  frame.addEventListener("touchend", (e) => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
    start = null;
  }, { passive: true });

  // Zoomed in with two fingers: fetch a version sharp enough for that zoom.
  const sharpen = async () => {
    const photo = photos.get(current);
    const zoom = window.visualViewport?.scale ?? 1;
    if (zoom < 1.1 || shown !== photo || !photo.srcset) return;
    const needed = Math.ceil(photo.getBoundingClientRect().width * zoom);
    if (needed <= (photo.sharpFor ?? 0)) return;
    photo.sharpFor = needed;
    // Loaded separately first, so the photo on the page never goes blank.
    const sharp = new Image();
    sharp.sizes = `${needed}px`;
    sharp.srcset = photo.srcset;
    try {
      await sharp.decode();
      if (photo.sharpFor === needed) photo.sizes = sharp.sizes;
    } catch {
      photo.sharpFor = 0;
    }
  };
  let zooming = 0;
  window.visualViewport?.addEventListener("resize", () => {
    clearTimeout(zooming);
    zooming = setTimeout(sharpen, 150);
  });

  // Let the first photo finish before fetching the next ones.
  if (first.complete) preloadNeighbours();
  else first.addEventListener("load", preloadNeighbours, { once: true });
});
