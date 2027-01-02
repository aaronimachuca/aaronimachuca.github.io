// Smooth height changes for dropdowns and photos.
//
// Changing the page's height bit by bit makes a phone redraw the page and its
// border on every frame. So the page is laid out once, at its tallest, and
// everything is then moved with transforms and opacity, which the graphics chip
// handles by itself. The page below slides, and the side vines stretch with it like an
// accordion, dissolving when their number changes.
window.pageMotion = (() => {
  const DISSOLVE = 96; // milliseconds a change in the number of vines takes
  const PHONE_DISSOLVE = 180;
  const PHONE_STRETCH = 1.4; // how much phones stretch the vines before their number changes
  const STEPS = 30;
  const phone = matchMedia("(max-width: 580px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  // Safari, and every browser on iPhones, rounds the height of a repeated image.
  const rounds = CSS.supports("font", "-apple-system-body");
  const ease = (t) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;

  const frame = () => document.querySelector(".hermit-bg-middle");
  const frameHeight = () => frame()?.getBoundingClientRect().height ?? 0;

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

  // The height of one vine, before it's stretched to fit and on a page of a given height.
  const naturalVine = () =>
    parseFloat(getComputedStyle(document.querySelector(".hermit-bg-m-l")).backgroundSize.split(" ")[1]);
  function vineAtRest(height, natural) {
    const size = height / Math.max(1, Math.round(height / natural));
    if (!rounds) return size;
    const snap = (y) => Math.round(y * devicePixelRatio) / devicePixelRatio;
    const top = frame().getBoundingClientRect().top + scrollY;
    return snap(top + size) - snap(top);
  }

  // How the vines move while the frame's height follows `heightAt`. They start and end
  // exactly as the page draws them when it stands still, so nothing jumps.
  //   before   how they look now, if they're already moving
  //   start, end  the real height of the frame before and after
  function planVines({ heightAt, duration, start, end, before }) {
    const natural = naturalVine();
    const first = before?.size ?? vineAtRest(start, natural);
    const last = vineAtRest(end, natural);
    const progress = (t) => ease(t / duration);
    const h0 = heightAt(0);
    const h1 = heightAt(duration);

    const fit = (height) => Math.max(1, Math.round(height / natural));
    const endCount = Math.max(1, Math.round(h1 / last));
    const counts = before?.counts ?? [{ count: Math.max(1, Math.round(h0 / first)), at: 0, half: 0 }];
    const known = counts.length;
    const latest = () => counts[counts.length - 1];

    if (phone.matches) {
      // As few changes as possible, evenly spread.
      const ratio = h1 / h0;
      const changes = Math.max(1, Math.ceil(Math.abs(Math.log(ratio)) / Math.log(PHONE_STRETCH)));
      for (let k = 1; k <= changes; k++) {
        const count = k === changes ? endCount : fit(h0 * ratio ** (k / changes));
        if (count === latest().count) continue;
        const height = h0 * ratio ** ((k - 0.5) / changes);
        let i = 1;
        while (i < 200 && (heightAt((i / 200) * duration) - height) * (h1 - h0) < 0) i++;
        const at = (i / 200) * duration;
        if (at > latest().at + latest().half) counts.push({ count, at, half: 0 });
      }
    } else {
      for (let i = 1; i <= 200; i++) {
        const at = (i / 200) * duration;
        const count = fit(heightAt(at));
        if (count !== latest().count && at - latest().at >= DISSOLVE && at <= duration - DISSOLVE / 2)
          counts.push({ count, at, half: 0 });
      }
    }
    if (latest().count !== endCount) {
      if (counts.length > known) latest().count = endCount;
      else counts.push({ count: endCount, at: Math.max(duration / 2, latest().at + latest().half + 1) });
    }
    // Neighbouring dissolves must not run into each other.
    const added = counts.slice(known);
    const room = added.map(({ at }, k) => at - Math.max(0, counts[known + k - 1].at));
    const longest = Math.min(PHONE_DISSOLVE, ...room, duration - latest().at);
    added.forEach((change) => (change.half = (phone.matches ? longest : DISSOLVE) / 2));

    const correct0 = before?.correct ?? (first * counts[0].count) / h0;
    const correct1 = (last * endCount) / h1;
    const correct = (t) => correct0 + (correct1 - correct0) * progress(t);
    const opacity = (k, t) => {
      const done = ({ at, half }) => (half ? (t - at + half) / (2 * half) : t < at ? 0 : 1);
      const rise = k === 0 ? 1 : done(counts[k]);
      const fall = k === counts.length - 1 ? 1 : 1 - done(counts[k + 1]);
      return Math.min(1, Math.max(0, Math.min(rise, fall)));
    };
    return {
      layers: counts.map(({ count }, k) => ({
        size: (t) => (heightAt(t) / count) * correct(t),
        opacity: counts.length > 1 ? (t) => opacity(k, t) : null,
        marks: [counts[k], counts[k + 1]].flatMap((c) => (c ? [c.at - c.half, c.at + c.half] : [])),
      })),
      at: (t) => ({
        correct: correct(t),
        counts: counts
          .filter((_, k) => opacity(k, t) > 0)
          .map(({ count, at, half }) => ({ count, at: at - t, half })),
      }),
    };
  }

  // Draws the vines of a plan. Only the ones near the screen, so a long page moves as
  // easily as a short one.
  function drawVines(plan, { heightAt, duration, times, pageShift }) {
    const vines = [...document.querySelectorAll(".hermit-bg-m-l, .hermit-bg-m-r")];
    if (!vines.length) return { animations: [], remove() {} };
    const spare = innerHeight * (phone.matches ? 0.5 : 1);
    const { top: frameTop, height: tall } = frame().getBoundingClientRect();
    const seen = -frameTop;
    const top = Math.max(0, seen - spare - pageShift);
    const bottom = seen + innerHeight + spare;
    // A whole number of the screen's pixels, so no browser needs to round it.
    const tile = Math.max(1, Math.round(naturalVine() * devicePixelRatio)) / devicePixelRatio;
    const timing = { duration, fill: "both" };
    const animations = [];
    const drawn = [];
    vines.forEach((vine) => {
      vine.classList.add("has-layers");
      // A window that ends where the flames are, so the vines never show below them.
      const view = document.createElement("div");
      view.className = "vine-window";
      vine.appendChild(view);
      drawn.push(view);
      const edge = (t) => heightAt(t) - tall;
      animations.push(view.animate(times.map((t) => ({ transform: `translateY(${edge(t)}px)` })), timing));
      plan.layers.forEach(({ size, opacity, marks }) => {
        const from = Math.floor(Math.min(...times.map((t) => top / size(t))));
        const to = Math.ceil(Math.max(...times.map((t) => bottom / size(t))));
        const layer = document.createElement("div");
        layer.className = "vine-layer";
        Object.assign(layer.style, {
          top: `${from * tile}px`,
          height: `${(to - from) * tile}px`,
          transformOrigin: `0 ${-from * tile}px`,
          backgroundSize: `100% ${tile}px`,
        });
        view.appendChild(layer);
        const moves = times.map((t) => ({
          transform: `translateY(${-edge(t)}px) scaleY(${size(t) / tile})`,
        }));
        animations.push(layer.animate(moves, timing));
        if (opacity) {
          const points = [0, duration, ...marks].filter((t) => t >= 0 && t <= duration);
          const fades = [...new Set(points)].sort((a, b) => a - b);
          animations.push(layer.animate(fades.map((t) => ({ offset: t / duration, opacity: opacity(t) })), timing));
        }
      });
    });
    return {
      animations,
      remove() {
        drawn.forEach((view) => view.remove());
        vines.forEach((vine) => vine.classList.toggle("has-layers", !!vine.querySelector(".vine-window")));
      },
    };
  }

  const sample = (duration) => [...Array(STEPS + 1).keys()].map((i) => (i / STEPS) * duration);

  // How far the page can scroll once the frame is `height` tall instead of what it is now.
  function roomAt(height) {
    const page = document.querySelector(".hermit-container");
    const gap = parseFloat(getComputedStyle(page).marginBottom);
    return Math.max(0, page.offsetTop + page.offsetHeight + gap + height - frameHeight() - innerHeight);
  }

  /*
    Plays one change from one page height to another, for the photos. The page must
    already be laid out at the taller of the two.
      after     the element whose height changes
      from, to  heights of the frame before and after
      duration  milliseconds
  */
  function play({ after, from, to, duration }) {
    if (reduced.matches || !duration || !frame()) return { clear() {} };
    const tall = frameHeight();
    const times = sample(duration);
    const timing = { duration, fill: "both" };
    const heightAt = (t) => from + (to - from) * ease(t / duration);
    const pageShift = to < from ? Math.max(0, scrollY - roomAt(to)) : 0;
    const animations = following(after, Math.abs(to - from)).map((el) =>
      el.animate(times.map((t) => ({ transform: `translateY(${heightAt(t) - tall}px)` })), timing)
    );
    const plan = planVines({ heightAt, duration, start: from, end: to });
    const vines = drawVines(plan, { heightAt, duration, times, pageShift });
    if (pageShift) {
      const page = document.querySelector(".hermit-container");
      const moves = times.map((t) => ({ transform: `translateY(${pageShift * ease(t / duration)}px)` }));
      animations.push(page.animate(moves, timing));
    }
    return {
      clear() {
        [...animations, ...vines.animations].forEach((a) => a.cancel());
        vines.remove();
      },
    };
  }

  return {
    play, naturalVine, planVines, drawVines, following, frame, frameHeight, roomAt, sample, keepScroll, ease, reduced,
    scrollRoom: () => Math.max(0, document.documentElement.scrollHeight - innerHeight),
  };
})();

// Dropdowns. Several can move at the same time: each keeps its own movement, and when
// one is clicked, all of them are combined into a single new set of animations that
// carries on from exactly where everything is.
(() => {
  const DURATION = 400;
  const LONGER = 200; // extra milliseconds a dropdown that fills the screen gets
  const { ease, frameHeight, keepScroll } = pageMotion;
  const moving = new Map(); // dropdown -> its movement: open, from, to, began, duration, size, full
  let scene = null; // what is playing now

  const progressOf = (m, t) => ease((t - m.began) / m.duration);
  const shownOf = (m, t) => m.from + (m.to - m.from) * progressOf(m, t);

  function stop() {
    if (!scene) return;
    scene.animations.forEach((a) => a.cancel());
    scene.vines.remove();
    scene.parts.forEach((part) => (part.style.willChange = part.style.pointerEvents = ""));
    scene = null;
  }

  // A dropdown can be many screens tall, but only what fits on the screen is seen
  // moving. While it moves, it's cut off a little below the screen, so a long one is as
  // smooth as a short one. The cut leaves a whole number of vines, at the size they have
  // on the full page. The rest is added out of sight at the end.
  //   full   how much taller the page gets with all of it
  //   least  how much of it has to be kept
  // Returns how much is left.
  function cutToScreen({ content, inner }, full, least) {
    inner.style.height = "";
    const box = content.getBoundingClientRect();
    const opened = frameHeight();
    // Moving dropdowns above it can pull it up by their whole height.
    let top = box.top;
    moving.forEach((m, other) => {
      if (other.content.getBoundingClientRect().top < box.top) top -= m.size;
    });
    const needed = innerHeight / 4 + Math.max(0, innerHeight - top);
    const vine = opened / Math.max(1, Math.round(opened / pageMotion.naturalVine()));
    const closed = opened - full;
    const size = Math.max(least, Math.ceil((closed + needed) / vine) * vine - closed);
    if (size > full - 1) return full;
    keepScroll(() => (inner.style.height = `${box.height - (full - size)}px`));
    return frameHeight() - closed;
  }

  function finish() {
    keepScroll(() => {
      moving.forEach((m, drop) => {
        drop.el.open = m.open;
        drop.el.classList.remove("closing");
        drop.inner.style.height = "";
      });
    });
    stop();
    moving.clear();
  }

  function click(drop) {
    const { el } = drop;
    const fresh = !scene;
    const now = scene ? scene.time() : 0;
    const before = scene && { vines: scene.plan.at(now), page: scene.pageAt(now) };
    const start = frameHeight();
    stop();
    moving.forEach((m) => (m.began -= now)); // times are counted from this click

    const old = moving.get(drop);
    const opening = old ? !old.open : !el.open;
    el.classList.toggle("closing", !opening);
    if (old) {
      // Clicked again while still moving: turn around from where it is.
      const to = opening ? old.size : 0;
      const done = Math.min(old.duration, -old.began);
      const turned =
        old.from === to
          ? { from: old.to, to, began: done - old.duration }
          : { from: shownOf(old, 0), to, began: 0, duration: DURATION };
      moving.set(drop, { ...old, open: opening, ...turned });
    } else {
      const [closed, opened] = keepScroll(() => {
        el.open = false;
        const height = frameHeight();
        el.open = true;
        return [height, frameHeight()];
      });
      const full = opened - closed;
      const size = cutToScreen(drop, full, 0);
      const long = Math.min(1, Math.max(0, size / innerHeight - 0.5) * 2);
      const duration = DURATION + LONGER * long;
      moving.set(drop, {
        open: opening,
        from: opening ? 0 : size,
        to: opening ? size : 0,
        began: 0,
        duration,
        size,
        full,
      });
    }

    // The others may now end up higher on the screen, where more of their text is seen.
    moving.forEach((m, other) => {
      if (other === drop && !old) return;
      const size = cutToScreen(other, m.full, m.size);
      if (size > m.size + 1 && m.open) {
        const duration = Math.max(DURATION, m.began + m.duration);
        Object.assign(m, { from: shownOf(m, 0), to: size, began: 0, duration });
      }
      m.size = size;
    });

    const moves = [...moving];
    const duration = Math.max(...moves.map(([, m]) => m.began + m.duration));
    if (pageMotion.reduced.matches || duration <= 0 || !pageMotion.frame()) return finish();

    // The page is now laid out with every moving dropdown open.
    const tall = frameHeight();
    const hidden = (m, t) => m.size - shownOf(m, t);
    const heightAt = (t) => tall - moves.reduce((sum, [, m]) => sum + hidden(m, t), 0);
    const end = tall + moves.reduce((sum, [, m]) => sum + (m.open ? m.full - m.size : -m.size), 0);

    // A page that gets shorter near its end also scrolls up. Moving it by the same
    // amount along the way keeps that from happening in one jump.
    const page0 = before?.page ?? 0;
    const page1 = Math.max(0, scrollY - pageMotion.roomAt(end));
    const pageAt = (t) => page0 + (page1 - page0) * ease(t / duration);

    const times = pageMotion.sample(duration);
    const timing = { duration, fill: "both" };
    const animations = [];
    const parts = [];
    const slide = (part, y) => {
      parts.push(part);
      animations.push(part.animate(times.map((t) => ({ transform: `translateY(${y(t)}px)` })), timing));
    };

    const distance = moves.reduce((sum, [, m]) => sum + m.size, 0);
    const below = new Map();
    moves.forEach(([d, m]) =>
      pageMotion.following(d.el, distance).forEach((part) => below.set(part, [...(below.get(part) ?? []), m]))
    );
    below.forEach((ms, part) => slide(part, (t) => -ms.reduce((sum, m) => sum + hidden(m, t), 0)));
    // The text is uncovered by sliding its box up while the text inside slides down by
    // the same amount, so it stays in place. Clipping it instead would make iPhones
    // redraw all of it on every frame.
    moves.forEach(([d, m]) => {
      slide(d.inner, (t) => hidden(m, t));
      slide(d.content, (t) => -hidden(m, t));
      d.content.style.pointerEvents = "none"; // or it catches taps meant for the titles it slides under
    });

    const plan = pageMotion.planVines({ heightAt, duration, start, end, before: before?.vines });
    const vines = pageMotion.drawVines(plan, { heightAt, duration, times, pageShift: Math.max(page0, page1) });
    if (page0 || page1) slide(document.querySelector(".hermit-container"), pageAt);
    animations.push(...vines.animations);
    parts.forEach((part) => (part.style.willChange = "transform"));

    const clock = animations[0];
    const mine = { animations, vines, parts, plan, pageAt, time: () => Math.min(duration, clock.currentTime ?? 0) };
    scene = mine;
    clock.onfinish = () => scene === mine && finish();

    // Everything is drawn first and set off two frames later, all at the same moment.
    // Otherwise a long text is still being drawn while it should already be moving.
    if (!fresh) return;
    animations.forEach((a) => a.pause());
    requestAnimationFrame(() =>
      requestAnimationFrame(() => scene === mine && animations.forEach((a) => a.play()))
    );
  }

  document.querySelectorAll("details").forEach((el) => {
    const summary = el.querySelector(":scope > summary");
    if (!summary) return;
    const content = document.createElement("div");
    const inner = document.createElement("div");
    content.className = inner.className = "details-content";
    [...el.childNodes].forEach((node) => node !== summary && inner.appendChild(node));
    content.appendChild(inner);
    el.appendChild(content);
    const drop = { el, content, inner };
    summary.addEventListener("click", (e) => {
      e.preventDefault();
      click(drop);
    });
  });
})();
