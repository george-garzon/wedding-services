import authored from "./interactions.json";

// Values, keyframes, timings and scroll ranges come from the template's authored
// interaction data. React owns the markup; this small player owns animated styles.
type Target = { id?: string; selector?: string; useEventTarget?: boolean | string };
type Item = { actionTypeId: string; config: {
  target: Target; delay?: number; duration?: number; easing?: string;
  xValue?: number; yValue?: number; zValue?: number;
  xUnit?: string; yUnit?: string; zUnit?: string;
  widthValue?: number; heightValue?: number; widthUnit?: string; heightUnit?: string;
  value?: number | string; filters?: { type: string; value: number; unit: string }[];
} };
type Group = { keyframe?: number; actionItems: Item[] };
type List = { useFirstGroupAsInitialState?: boolean; actionItemGroups?: Group[]; continuousParameterGroups?: { continuousActionGroups: Group[] }[] };
type ScrollConfig = { startsEntering: boolean; startsExiting: boolean; smoothing: number };
type Event = { target: Target; config: ScrollConfig[]; action: { config: { actionListId: string } } };
type Data = { actionLists: Record<string, List>; events: Record<string, Event> };
type Value = { value: number; unit: string };
type State = Record<string, Value>;
type Tween = { element: HTMLElement; key: string; from: number; to: Value; start: number; duration: number; easing?: string };
const data = authored as unknown as Data;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const round = (n: number) => Math.round(n * 100000) / 100000;

function values(item: Item): State {
  const c = item.config;
  const result: State = {};
  if (item.actionTypeId === "TRANSFORM_MOVE" || item.actionTypeId === "TRANSFORM_ROTATE") {
    for (const axis of ["x", "y", "z"] as const) {
      const value = c[`${axis}Value`];
      if (value !== undefined) result[`${item.actionTypeId === "TRANSFORM_MOVE" ? "t" : "r"}${axis}`] = { value, unit: (c[`${axis}Unit`] || "px").toLowerCase() };
    }
  } else if (item.actionTypeId === "STYLE_OPACITY") result.opacity = { value: Number(c.value), unit: "" };
  else if (item.actionTypeId === "STYLE_FILTER") {
    for (const f of c.filters || []) result[`filter-${f.type}`] = { value: f.value, unit: f.unit };
  } else if (item.actionTypeId === "STYLE_SIZE") {
    if (c.widthValue !== undefined) result.width = { value: c.widthValue, unit: (c.widthUnit || "px").toLowerCase() };
    if (c.heightValue !== undefined) result.height = { value: c.heightValue, unit: (c.heightUnit || "px").toLowerCase() };
  }
  return result;
}

function resolve(target: Target, root?: HTMLElement): HTMLElement[] {
  if (target.useEventTarget === true && root) return [root];
  const selector = target.selector || (target.id ? `[data-w-id="${target.id.split("|").pop()}"]` : "");
  if (!selector) return [];
  if (target.useEventTarget === "CHILDREN" && root) return [...root.querySelectorAll<HTMLElement>(selector)];
  return [...document.querySelectorAll<HTMLElement>(selector)];
}

export function startMotion() {
  let active = true;
  let frame = 0;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const states = new Map<HTMLElement, State>();
  const originals = new Map<HTMLElement, string | null>();
  const tweens: Tween[] = [];
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const cleanups: (() => void)[] = [];

  function stateFor(element: HTMLElement) {
    if (!states.has(element)) {
      originals.set(element, element.getAttribute("style"));
      states.set(element, {});
    }
    return states.get(element)!;
  }

  function write(element: HTMLElement, key: string, value: Value) {
    const state = stateFor(element);
    state[key] = value;
    const unit = (k: string, fallback = "0px") => state[k] ? `${round(state[k].value)}${state[k].unit}` : fallback;
    if (/^[tr][xyz]$/.test(key)) {
      element.style.transform = `translate3d(${unit("tx")}, ${unit("ty")}, ${unit("tz")}) scale3d(1, 1, 1) rotateX(${unit("rx", "0deg")}) rotateY(${unit("ry", "0deg")}) rotateZ(${unit("rz", "0deg")}) skew(0deg, 0deg)`;
    } else if (key.startsWith("filter-")) {
      element.style.filter = Object.keys(state).filter((k) => k.startsWith("filter-")).map((k) => `${k.slice(7)}(${unit(k)})`).join(" ");
    } else element.style.setProperty(key, `${round(value.value)}${value.unit}`);
  }

  function initial(element: HTMLElement, key: string): Value {
    const state = stateFor(element);
    if (state[key]) return state[key];
    const computed = getComputedStyle(element);
    if (key === "opacity") return { value: Number(computed.opacity), unit: "" };
    if (key === "width" || key === "height") return { value: parseFloat(computed[key]), unit: "px" };
    return { value: key === "filter-brightness" ? 100 : 0, unit: key.startsWith("r") ? "deg" : "px" };
  }

  function apply(item: Item, root?: HTMLElement, instant = false) {
    for (const element of resolve(item.config.target, root)) {
      for (const [key, destination] of Object.entries(values(item))) {
        if (instant || reduced.matches || !item.config.duration) write(element, key, destination);
        else {
          // A new hover cancels the previous writer for this property.
          for (let i = tweens.length - 1; i >= 0; i--) if (tweens[i].element === element && tweens[i].key === key) tweens.splice(i, 1);
          tweens.push({ element, key, from: initial(element, key).value, to: destination, start: performance.now() + (item.config.delay || 0), duration: item.config.duration, easing: item.config.easing });
        }
      }
    }
  }

  function wait(ms: number) {
    return new Promise<void>((resolve) => {
      const timer = setTimeout(() => { timers.delete(timer); resolve(); }, ms);
      timers.add(timer);
    });
  }

  async function play(id: string, root?: HTMLElement, loop = false) {
    const list = data.actionLists[id];
    const groups = list?.actionItemGroups;
    if (!groups) return;
    do {
      for (const group of groups.slice(list.useFirstGroupAsInitialState ? 1 : 0)) {
        if (!active) return;
        group.actionItems.forEach((item) => apply(item, root));
        const duration = Math.max(0, ...group.actionItems.map((item) => (item.config.duration || 0) + (item.config.delay || 0)));
        if (duration) await wait(duration);
      }
    } while (active && loop && !reduced.matches);
  }

  // Hover and keyboard focus share the same measured poses.
  for (const [selector, enter, leave] of [
    [".about-item-block", "a-4", "a-5"],
    [".party-item-block", "a-10", "a-11"],
    [".registry-item-block", "a-12", "a-13"],
  ]) {
    for (const element of document.querySelectorAll<HTMLElement>(selector)) {
      data.actionLists[enter].actionItemGroups?.[0].actionItems.forEach((item) => apply(item, element, true));
      const onEnter = () => { void play(enter, element); };
      const onLeave = () => { void play(leave, element); };
      element.addEventListener("mouseenter", onEnter);
      element.addEventListener("mouseleave", onLeave);
      element.addEventListener("focusin", onEnter);
      element.addEventListener("focusout", onLeave);
      cleanups.push(() => {
        element.removeEventListener("mouseenter", onEnter);
        element.removeEventListener("mouseleave", onLeave);
        element.removeEventListener("focusin", onEnter);
        element.removeEventListener("focusout", onLeave);
      });
    }
  }

  type Track = { element: HTMLElement; key: string; points: { at: number; value: Value }[] };
  const scrolls: { root: HTMLElement; config: ScrollConfig; progress: number; tracks: Track[]; staticWhenReduced: boolean }[] = [];
  for (const id of ["e-11", "e-12", "e-15", "e-26", "e-27"]) {
    const event = data.events[id];
    const root = resolve(event.target)[0];
    if (!root) continue;
    const tracks: Track[] = [];
    const groups = data.actionLists[event.action.config.actionListId].continuousParameterGroups?.[0].continuousActionGroups || [];
    for (const group of groups) for (const item of group.actionItems) {
      for (const element of resolve(item.config.target, root)) for (const [key, value] of Object.entries(values(item))) {
        let track = tracks.find((track) => track.element === element && track.key === key);
        if (!track) { track = { element, key, points: [] }; tracks.push(track); }
        track.points.push({ at: group.keyframe || 0, value });
      }
    }
    scrolls.push({ root, config: event.config[0], progress: 0, tracks, staticWhenReduced: id === "e-11" || id === "e-15" });
  }

  function tick(now: number) {
    if (!active) return;
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tween = tweens[i];
      if (now < tween.start) continue;
      const t = clamp((now - tween.start) / tween.duration);
      const easing = tween.easing === "inOutCubic" ? (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) : t;
      write(tween.element, tween.key, { value: tween.from + (tween.to.value - tween.from) * easing, unit: tween.to.unit });
      if (t === 1) tweens.splice(i, 1);
    }
    for (const scroll of scrolls) {
      const rect = scroll.root.getBoundingClientRect();
      const height = document.documentElement.clientHeight;
      // Same entry/exit definition as the authored SCROLLING_IN_VIEW event.
      const start = rect.top + Math.min(rect.height * (scroll.config.startsEntering ? 0 : 1), height);
      const distance = Math.min(height + rect.top + rect.height * (scroll.config.startsExiting ? 0 : 1) - start, document.documentElement.scrollHeight);
      const target = reduced.matches && scroll.staticWhenReduced ? 1 : clamp((height - start) / distance);
      scroll.progress = round(scroll.progress + (target - scroll.progress) * (reduced.matches ? 1 : Math.max(1 - scroll.config.smoothing / 100, .01)));
      const percentage = scroll.progress * 100;
      for (const track of scroll.tracks) {
        let left = track.points[0];
        let right = left;
        for (const point of track.points) {
          if (point.at <= percentage) left = point;
          if (point.at >= percentage) { right = point; break; }
          right = point;
        }
        const t = left === right ? 0 : clamp((percentage - left.at) / (right.at - left.at));
        write(track.element, track.key, { value: left.value.value + (right.value.value - left.value.value) * t, unit: left.value.unit });
      }
    }
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);

  if (document.querySelector(".hero-image")) {
    if (reduced.matches) data.actionLists.a.actionItemGroups?.[2].actionItems.forEach((item) => apply(item, undefined, true));
    else { void play("a", undefined, true); void play("a-8", undefined, true); }
  }

  function setVideoPreference() {
    document.querySelectorAll("video").forEach((video) => {
      if (reduced.matches) video.pause();
      else void video.play().catch(() => { /* The poster remains visible if autoplay is unavailable. */ });
    });
  }
  setVideoPreference();
  reduced.addEventListener("change", setVideoPreference);

  return () => {
    active = false;
    cancelAnimationFrame(frame);
    timers.forEach(clearTimeout);
    cleanups.forEach((cleanup) => cleanup());
    reduced.removeEventListener("change", setVideoPreference);
    originals.forEach((style, element) => { if (style === null) element.removeAttribute("style"); else element.setAttribute("style", style); });
  };
}
