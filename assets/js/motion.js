// Smooth height changes for dropdowns and photos.
//
// Changing the page's height bit by bit makes a phone redraw the page and its
// border on every frame. So the page is laid out once, at its taller size, and
// everything is then moved with transforms and opacity, which the graphics chip
// handles by itself. The result looks the same: the page below slides, and the
// side vines stretch like an accordion and dissolve when their number changes.
window.pageMotion = (() => {
  const DISSOLVE = 96; // milliseconds a change in the number of vines takes
  // Phones fit many small vines, so their number would change several times in a row,
  // which looks like flickering. They get one longer dissolve instead, or a few if the
  // vines would otherwise stretch too far.
  const phone = matchMedia("(max-width: 580px)");
  const PHONE_DISSOLVE = 180;
  const PHONE_STRETCH = 1.4;
  const STEPS = 24;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = (t) => (1 - Math.cos(Math.PI * t)) / 2;
  const times = [...Array(STEPS + 1).keys()].map((i) => i / STEPS);

  const frame = () => document.querySelector(".hermit-bg-middle");
  const frameHeight = () => frame()?.getBoundingClientRect().height ?? 0;
  // The height of one vine before it's stretched to fit, in pixels.
  const vineHeight = () => parseFloat(getComputedStyle(document.querySelector(".hermit-bg-m-l")).backgroundSize.split(" ")[1]);
  const scrollRoom = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);

  // Runs `change` without letting a briefly shorter page move the scroll position.
  function keepScroll(change) {
    const y = scrollY;
    const result = change();
    if (scrollY !== y) scrollTo({ top: y, behavior: "instant" });
    return result;
  }

  // Everything that comes after `el` on the page and is near the screen.
  function following(el, distance) {
    const found = [];
    for (let node = el; node && !node.matches(".hermit-content"); node = node.parentElement) {
      for (let next = node.nextElementSibling; next; next = next.nextElementSibling) {
        const box = next.getBoundingClientRect();
        if (box.height && box.top < innerHeight + distance && box.bottom > -distance) found.push(next);
      }
    }
    const flames = document.querySelector(".hermit-bg-bottom");
    return flames ? [...found, flames] : found;
  }

  // Which numbers of vines are shown between two heights, and when each starts.
  function vineCounts(heightAt, natural, duration) {
    const fit = (height) => Math.max(1, Math.round(height / natural));
    const counts = [{ count: fit(heightAt(0)), at: 0 }];
    const gap = DISSOLVE / duration;
    for (let i = 1; i <= 200; i++) {
      const t = i / 200;
      const count = fit(heightAt(ease(t)));
      const last = counts[counts.length - 1];
      if (count !== last.count && t - last.at >= gap && t <= 1 - gap / 2) counts.push({ count, at: t });
    }
    const end = fit(heightAt(1));
    if (counts[counts.length - 1].count !== end) counts[counts.length - 1].count = end;
    return counts;
  }

  // The same for phones: as few changes as possible, evenly spread.
  function vineCountsPhone(from, to, natural) {
    const fit = (height) => Math.max(1, Math.round(height / natural));
    const ratio = to / from;
    const changes = Math.max(1, Math.ceil(Math.abs(Math.log(ratio)) / Math.log(PHONE_STRETCH)));
    const counts = [{ count: fit(from), at: 0 }];
    for (let k = 1; k <= changes; k++) {
      const count = fit(from * ratio ** (k / changes));
      if (count === counts[counts.length - 1].count) continue;
      const progress = (from * ratio ** ((k - 0.5) / changes) - from) / (to - from);
      counts.push({ count, at: Math.acos(1 - 2 * progress) / Math.PI });
    }
    return counts;
  }

  /*
    Plays the change from one page height to another. The page must already be
    laid out at the taller of the two.
      after     the element whose height changes
      from, to  heights of the frame before and after
      room      how far the page can scroll afterwards
      duration  milliseconds
    Returns the animations, so they can be reversed part-way.
  */
  function play({ after, from, to, room, duration }) {
    if (reduced.matches) duration = 0;
    const tall = frameHeight();
    const heightAt = (p) => from + (to - from) * p;
    const timing = { duration, fill: "both" };
    const steps = (make) => times.map((t) => make(heightAt(ease(t))));
    const animations = [];

    following(after, Math.abs(to - from)).forEach((el) =>
      animations.push(el.animate({ transform: steps((h) => `translateY(${h - tall}px)`) }, timing))
    );

    // A page that gets shorter near its end also scrolls up. Moving it by the same
    // amount along the way keeps that from happening in one jump.
    const extra = to < from ? Math.max(0, scrollY - room) : 0;
    const page = document.querySelector(".hermit-container");
    if (extra && page) {
      animations.push(
        page.animate({ transform: steps((h) => `translateY(${(extra * (from - h)) / (from - to)}px)`) }, timing)
      );
    }

    const vines = [...document.querySelectorAll(".hermit-bg-m-l, .hermit-bg-m-r")];
    const layers = [];
    if (vines.length && tall) {
      const natural = vineHeight();
      // Only the vines within a screen of what's visible are drawn (half a screen on
      // phones), so a long page moves as easily as a short one.
      const spare = innerHeight * (phone.matches ? 0.5 : 1);
      const seen = -vines[0].getBoundingClientRect().top;
      const top = Math.max(0, seen - extra - spare);
      const bottom = Math.min(tall, ((seen + innerHeight + spare) * tall) / Math.min(from, to));
      const counts = phone.matches
        ? vineCountsPhone(from, to, natural)
        : vineCounts(heightAt, natural, duration || 1);
      // Neighbouring dissolves must not run into each other.
      const gaps = counts.slice(1).map(({ at }, k) => at - counts[k].at);
      const longest = Math.min(...gaps, counts.length > 1 ? 1 - counts[counts.length - 1].at : 1);
      const half = phone.matches
        ? Math.min(PHONE_DISSOLVE / (duration || 1) / 2, longest / 2)
        : DISSOLVE / (duration || 1) / 2;
      const opacityAt = (k, t) => {
        const rise = k === 0 ? 1 : (t - counts[k].at + half) / (2 * half);
        const fall = k === counts.length - 1 ? 1 : 1 - (t - counts[k + 1].at + half) / (2 * half);
        return Math.min(1, Math.max(0, Math.min(rise, fall)));
      };
      vines.forEach((vine) => {
        vine.classList.add("has-layers");
        counts.forEach(({ count }, k) => {
          const layer = document.createElement("div");
          layer.className = "vine-layer";
          layer.style.setProperty("--vine-count", count); // the styles need it to draw the vines
          const start = Math.floor(top);
          Object.assign(layer.style, {
            top: `${start}px`,
            bottom: "auto",
            height: `${Math.max(0, Math.ceil(bottom) - start)}px`,
            transformOrigin: `0 ${-start}px`,
            backgroundPosition: `0 ${-start}px`,
            backgroundSize: `100% ${tall / count}px`,
          });
          vine.appendChild(layer);
          layers.push(layer);
          animations.push(layer.animate({ transform: steps((h) => `scaleY(${h / tall})`) }, timing));
          if (counts.length > 1) {
            const marks = [0, 1];
            [counts[k].at, counts[k + 1]?.at].forEach((at) => {
              if (at) marks.push(at - half, at + half);
            });
            const offsets = [...new Set(marks.filter((m) => m >= 0 && m <= 1))].sort((a, b) => a - b);
            animations.push(layer.animate(offsets.map((offset) => ({ offset, opacity: opacityAt(k, offset) })), timing));
          }
        });
      });
    }

    return {
      moving: [...new Set(animations.map((a) => a.effect.target))],
      animations,
      timing,
      steps,
      tall,
      reverse: () => animations.forEach((a) => a.reverse()),
      clear() {
        animations.forEach((a) => a.cancel());
        layers.forEach((layer) => layer.remove());
        // Another change may still be drawing its vines here.
        vines.forEach((vine) => vine.classList.toggle("has-layers", !!vine.querySelector(".vine-layer")));
      },
    };
  }

  // Only one dropdown moves at a time. Two at once would measure each other halfway.
  // Opening another one puts the first straight to its end.
  let finishMoving = null;
  const startMoving = (finish) => (finishMoving = finish);
  const settle = () => finishMoving?.();

  return { play, frameHeight, vineHeight, scrollRoom, keepScroll, reduced, startMoving, settle };
})();

// Dropdowns
document.querySelectorAll("details").forEach((el) => {
  const DURATION = 400;
  const LONGER = 200; // extra milliseconds a dropdown that fills the screen gets
  const summary = el.querySelector(":scope > summary");
  if (!summary) return;

  const content = document.createElement("div");
  content.className = "details-content";
  const inner = document.createElement("div");
  inner.className = "details-content";
  [...el.childNodes].forEach((node) => {
    if (node !== summary) inner.appendChild(node);
  });
  content.appendChild(inner);
  el.appendChild(content);

  // A dropdown can be many screens tall, but only what fits on the screen is seen
  // moving. While it moves, it's cut off a little below the screen, so a long one is
  // as smooth as a short one. The cut leaves a whole number of vines, at the size they
  // have on the full page, so nothing changes on screen when the rest is added.
  // Returns the height of the frame with the dropdown open.
  function cutToScreen(closed, opened) {
    const box = content.getBoundingClientRect();
    const spare = innerHeight / 4;
    const needed = Math.max(spare, innerHeight + spare - box.top);
    const vine = opened / Math.max(1, Math.round(opened / pageMotion.vineHeight()));
    const cut = Math.ceil((closed + needed) / vine) * vine;
    if (!(cut < opened - 1)) return opened;
    pageMotion.keepScroll(() => (inner.style.height = `${box.height - (opened - cut)}px`));
    return pageMotion.frameHeight();
  }

  let opening = el.open;
  let motion = null;

  summary.addEventListener("click", (e) => {
    e.preventDefault();
    opening = !opening;
    el.classList.toggle("closing", !opening);

    // Clicked again while still moving: turn around from where it is.
    if (motion) {
      if (motion.started) motion.reverse();
      else pageMotion.settle();
      return;
    }

    pageMotion.settle();

    const [closed, full, room] = pageMotion.keepScroll(() => {
      el.open = false;
      const heightClosed = pageMotion.frameHeight();
      const roomClosed = pageMotion.scrollRoom();
      el.open = true;
      return [heightClosed, pageMotion.frameHeight(), roomClosed];
    });

    const opened = cutToScreen(closed, full);
    const distance = opened - closed;

    motion = pageMotion.play({
      after: el,
      from: opening ? closed : opened,
      to: opening ? opened : closed,
      room,
      duration: DURATION + LONGER * Math.min(1, Math.max(0, distance / innerHeight - 0.5) * 2),
    });
    const { animations, timing, steps, tall } = motion;
    // The text is uncovered by sliding its box up while the text inside slides down by
    // the same amount, so it stays in place. Clipping it instead would make iPhones
    // redraw all of it on every frame.
    animations.push(
      inner.animate({ transform: steps((h) => `translateY(${tall - h}px)`) }, timing),
      content.animate({ transform: steps((h) => `translateY(${h - tall}px)`) }, timing)
    );

    const moving = [inner, content, ...motion.moving.filter((part) => !part.matches(".vine-layer"))];
    moving.forEach((part) => (part.style.willChange = "transform"));

    const finish = () => {
      pageMotion.startMoving(null);
      pageMotion.keepScroll(() => {
        el.open = opening;
        inner.style.height = "";
      });
      el.classList.remove("closing");
      motion.clear();
      moving.forEach((part) => (part.style.willChange = ""));
      motion = null;
    };
    pageMotion.startMoving(finish);
    animations[animations.length - 1].onfinish = finish;

    // Everything is drawn first and set off two frames later, all at the same moment.
    // Otherwise a long text is still being drawn while it should already be moving.
    const mine = motion;
    animations.forEach((a) => a.pause());
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (motion !== mine) return;
        mine.started = true;
        animations.forEach((a) => a.play());
      })
    );
  });
});
