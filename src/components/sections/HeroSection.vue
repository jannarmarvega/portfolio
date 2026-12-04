<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { personalInfo } from '../../data/personal.js'

/* ------------------------------------------------------------------
 * Content
 * ---------------------------------------------------------------- */
const nameParts = personalInfo.name.trim().split(/\s+/)
const lines = [nameParts[0], nameParts[nameParts.length - 1]].map((w) => w.toUpperCase())

// Global index per letter, so the stagger runs across both lines.
let n = 0
const nameLines = lines.map((word) => [...word].map((ch) => ({ ch, i: n++ })))

const tickerWords = [
  'web platforms',
  'AI chatbots',
  'GIS maps',
  'mobile apps',
  'survey builders',
  'Laravel APIs',
]

const allSkills = Object.values(personalInfo.skills).flat()
const pick = (from, count, offset) =>
  Array.from({ length: count }, (_, k) => from[(offset + k * 7) % from.length])

// Background wall: five columns of minimal, image-free cards.
const glyphs = ['bars', 'ring', 'dots', 'wave', 'grid', 'pulse']
const tones = ['paper', 'paper', 'paper', 'ink', 'paper', 'lime', 'paper']
const columns = Array.from({ length: 5 }, (_, c) =>
  pick(allSkills, 7, c * 3).map((label, k) => ({
    label: label.replace(/\s*\(.*\)/, ''),
    glyph: glyphs[(c + k) % glyphs.length],
    tone: tones[(c * 2 + k) % tones.length],
    tall: (c + k) % 3 === 0,
    no: String(c * 7 + k + 1).padStart(2, '0'),
  }))
)

const bandInk = ['Full Stack', 'VILT Stack', 'MERN Stack', 'AI Agents', 'GIS Mapping', 'Flutter', 'Kotlin', 'Nuxt', 'FastAPI']
const bandLime = personalInfo.stats.map((s) =>
  /\d/.test(s.value) ? `${s.value} ${s.label}` : `${s.label} · ${s.value}`
)

/* ------------------------------------------------------------------
 * State
 * ---------------------------------------------------------------- */
const heroEl = ref(null)
const letterEls = ref([])
const measureEls = ref([])

const reduced = typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const showIntro = ref(!reduced && !sessionStorage.getItem('hero-intro-seen'))
const introLeaving = ref(false)
const counter = ref(0)
const isIn = ref(false)
const pointerActive = ref(false)

const tickIndex = ref(0)
const tickWidths = ref([])
const tickWidth = computed(() => tickWidths.value[tickIndex.value] ?? null)

let rafId = 0
let tickTimer = 0
let heroVisible = true
let io = null
const target = { x: 0, y: 0, px: -999, py: -999 }
const cur = { x: 0, y: 0, px: -999, py: -999, vel: 0 }
let lastScroll = 0

/* ------------------------------------------------------------------
 * Intro: counter 00 → 100, then lime shutters lift away
 * ---------------------------------------------------------------- */
function runIntro() {
  if (!showIntro.value) {
    requestAnimationFrame(() => (isIn.value = true))
    return
  }
  document.documentElement.style.overflow = 'hidden'
  const start = performance.now()
  const dur = 1100
  const step = (now) => {
    const t = Math.min(1, (now - start) / dur)
    counter.value = Math.round(100 * (1 - Math.pow(1 - t, 3)))
    if (t < 1) return requestAnimationFrame(step)
    introLeaving.value = true
    setTimeout(() => (isIn.value = true), 250)
    setTimeout(() => {
      showIntro.value = false
      document.documentElement.style.overflow = ''
      sessionStorage.setItem('hero-intro-seen', '1')
    }, 1300)
  }
  requestAnimationFrame(step)
}

/* ------------------------------------------------------------------
 * Ticker: slot-machine word swap with an elastic width
 * ---------------------------------------------------------------- */
function measureTicker() {
  tickWidths.value = measureEls.value.map((el) => Math.ceil(el.getBoundingClientRect().width))
}

/* ------------------------------------------------------------------
 * One rAF loop drives everything pointer- and scroll-linked
 * ---------------------------------------------------------------- */
function onPointerMove(e) {
  const r = heroEl.value.getBoundingClientRect()
  target.x = ((e.clientX - r.left) / r.width) * 2 - 1
  target.y = ((e.clientY - r.top) / r.height) * 2 - 1
  target.px = e.clientX - r.left
  target.py = e.clientY - r.top
  if (e.pointerType === 'mouse') pointerActive.value = true
}

function onPointerLeave() {
  target.x = 0
  target.y = 0
  pointerActive.value = false
  letterEls.value.forEach((el) => {
    el.style.fontVariationSettings = ''
    el.style.transform = ''
  })
}

function frame() {
  rafId = requestAnimationFrame(frame)
  if (!heroVisible || !heroEl.value) return

  const ease = 0.08
  cur.x += (target.x - cur.x) * ease
  cur.y += (target.y - cur.y) * ease
  cur.px += (target.px - cur.px) * 0.18
  cur.py += (target.py - cur.py) * 0.18

  const y = window.scrollY
  const h = heroEl.value.offsetHeight || 1
  const p = Math.min(1, Math.max(0, y / h))
  cur.vel += ((y - lastScroll) - cur.vel) * 0.12
  lastScroll = y

  const s = heroEl.value.style
  s.setProperty('--mx', cur.x.toFixed(4))
  s.setProperty('--my', cur.y.toFixed(4))
  s.setProperty('--px', `${cur.px.toFixed(1)}px`)
  s.setProperty('--py', `${cur.py.toFixed(1)}px`)
  s.setProperty('--p', p.toFixed(4))
  s.setProperty('--vel', Math.max(-1, Math.min(1, cur.vel / 40)).toFixed(4))

  // Letters near the pointer melt from heavy to hairline and lift a little.
  if (pointerActive.value && isIn.value) {
    const R = 260
    for (const el of letterEls.value) {
      const b = el.getBoundingClientRect()
      const hr = heroEl.value.getBoundingClientRect()
      const dx = b.left + b.width / 2 - hr.left - cur.px
      const dy = b.top + b.height / 2 - hr.top - cur.py
      const f = Math.max(0, 1 - Math.hypot(dx, dy) / R)
      const k = f * f * (3 - 2 * f) // smoothstep
      el.style.fontVariationSettings = `'wght' ${Math.round(860 - k * 640)}`
      el.style.transform = `translateY(${(-k * 0.06).toFixed(3)}em)`
    }
  }
}

/* ------------------------------------------------------------------
 * Magnetic buttons
 * ---------------------------------------------------------------- */
function magnet(e) {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const dx = e.clientX - (r.left + r.width / 2)
  const dy = e.clientY - (r.top + r.height / 2)
  el.style.transform = `translate(${dx * 0.25}px, ${dy * 0.35}px)`
}
function unmagnet(e) {
  e.currentTarget.style.transform = ''
}

/* ------------------------------------------------------------------
 * Lifecycle
 * ---------------------------------------------------------------- */
onMounted(async () => {
  runIntro()

  await nextTick()
  measureTicker()
  document.fonts?.ready.then(measureTicker)
  window.addEventListener('resize', measureTicker)

  if (!reduced) {
    tickTimer = setInterval(() => {
      tickIndex.value = (tickIndex.value + 1) % tickerWords.length
    }, 2200)

    io = new IntersectionObserver(([entry]) => (heroVisible = entry.isIntersecting))
    io.observe(heroEl.value)
    lastScroll = window.scrollY
    rafId = requestAnimationFrame(frame)
  }
})

onBeforeUnmount(() => {
  cancelAnimationFrame(rafId)
  clearInterval(tickTimer)
  io?.disconnect()
  window.removeEventListener('resize', measureTicker)
  document.documentElement.style.overflow = ''
})
</script>

<template>
  <section
    id="hero"
    ref="heroEl"
    class="hero"
    :class="{ 'is-in': isIn, 'is-pointer': pointerActive, 'is-reduced': reduced }"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
  >
    <!-- Intro shutters -->
    <Teleport to="body">
    <div v-if="showIntro" class="intro" :class="{ 'intro--leave': introLeaving }" aria-hidden="true">
      <span v-for="b in 5" :key="b" class="intro__bar" :style="{ '--b': b - 1 }"></span>
      <div class="intro__count">
        <span>{{ String(counter).padStart(3, '0') }}</span>
        <small>Loading portfolio</small>
      </div>
    </div>
    </Teleport>

    <!-- 3D card wall -->
    <div class="wall" aria-hidden="true">
      <div class="wall__plane">
        <div
          v-for="(col, c) in columns"
          :key="c"
          class="wall__col"
          :class="{ 'wall__col--down': c % 2 === 1 }"
          :style="{ '--speed': `${38 + c * 7}s` }"
        >
          <div class="wall__track">
            <template v-for="dup in 2" :key="dup">
              <div
                v-for="card in col"
                :key="dup + card.no"
                class="tile"
                :class="[`tile--${card.tone}`, { 'tile--tall': card.tall }]"
              >
                <div class="tile__top">
                  <span class="tile__no">{{ card.no }}</span>
                  <span class="tile__dot"></span>
                </div>
                <div class="glyph" :class="`glyph--${card.glyph}`">
                  <i v-for="g in 6" :key="g" :style="{ '--g': g }"></i>
                </div>
                <span class="tile__label">{{ card.label }}</span>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>

    <div class="veil" aria-hidden="true"></div>
    <div class="spot" aria-hidden="true"></div>

    <!-- Foreground -->
    <div class="hero__content">
      <div class="pill rise" style="--d: 0">
        <span class="pill__dot"></span>
        Available for work
        <span class="pill__sep"></span>
        <span class="pill__muted">{{ personalInfo.location.split(',')[0] }}, PH</span>
      </div>

      <h1 class="name">
        <span class="sr-only">{{ personalInfo.name }}, {{ personalInfo.title }}</span>
        <span
          v-for="(line, li) in nameLines"
          :key="li"
          class="name__line"
          :class="`name__line--${li}`"
          aria-hidden="true"
        >
          <span
            v-for="l in line"
            :key="l.i"
            ref="letterEls"
            class="name__char"
            :style="{ '--i': l.i }"
          >{{ l.ch }}</span>
          <span v-if="li === 0" class="name__badge rise" style="--d: 6">
            <span class="name__badge-orb"></span>
          </span>
        </span>
      </h1>

      <p class="ticker rise" style="--d: 7">
        <span class="ticker__lead">I build</span>
        <span class="ticker__box" :style="tickWidth ? { width: tickWidth + 'px' } : null">
          <Transition name="tick" :duration="900">
            <span :key="tickIndex" class="ticker__word">
              <span
                v-for="(ch, ci) in tickerWords[tickIndex]"
                :key="ci"
                class="ticker__ch"
                :style="{ '--c': ci }"
              >{{ ch === ' ' ? ' ' : ch }}</span>
            </span>
          </Transition>
        </span>
        <!-- invisible copies, measured once for the elastic width -->
        <span class="ticker__measure" aria-hidden="true">
          <span v-for="w in tickerWords" :key="w" ref="measureEls" class="ticker__word">{{ w }}</span>
        </span>
      </p>

      <p class="summary rise" style="--d: 8">
        {{ personalInfo.summary[0] }}
      </p>

      <div class="actions rise" style="--d: 9">
        <a href="#projects" class="cta cta--ink" @pointermove="magnet" @pointerleave="unmagnet">
          <span>View my work</span>
          <span class="cta__arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>
          </span>
        </a>
        <a href="#message" class="cta cta--ghost" @pointermove="magnet" @pointerleave="unmagnet">
          Ask me anything
        </a>
        <div class="cta cta--ghost cta--resume" role="group" aria-label="Download resume">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
          <span>Resume</span>
          <a href="/Jann_Vega_Resume.pdf" class="cta__fmt" download>PDF</a>
          <a href="/Jann_Vega_Resume.docx" class="cta__fmt" download>Word</a>
        </div>
      </div>
    </div>

    <!-- Crossing marquee bands -->
    <div class="bands" aria-hidden="true">
      <div class="band band--ink">
        <div class="band__track">
          <template v-for="dup in 2" :key="dup">
            <span v-for="w in bandInk" :key="dup + w" class="band__item">{{ w }}<i>✦</i></span>
          </template>
        </div>
      </div>
      <div class="band band--lime">
        <div class="band__track band__track--rev">
          <template v-for="dup in 4" :key="dup">
            <span v-for="w in bandLime" :key="dup + w" class="band__item">{{ w }}<i>●</i></span>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
@use '../../assets/styles/variables' as *;
@use '../../assets/styles/mixins' as *;

$ink: var(--color-base-content, #111113);
$paper: var(--color-base-200, #f4f4ef);
$lime: var(--color-accent, #c6f432);
$expo: cubic-bezier(0.16, 1, 0.3, 1);
$inout: cubic-bezier(0.76, 0, 0.24, 1);

.hero {
  --mx: 0;
  --my: 0;
  --p: 0;
  --vel: 0;
  --px: -999px;
  --py: -999px;

  position: relative;
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
  isolation: isolate;
  background: $paper;
  padding: calc($nav-height + 16px) 24px 190px;

  @include respond(md) {
    padding-bottom: 170px;
  }
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

/* ================================================================
 * Intro
 * ============================================================== */
.intro {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  pointer-events: none;

  &__bar {
    background: $lime;
    transform-origin: top;
    transition: transform 0.9s $inout;
    transition-delay: calc(var(--b) * 0.06s);
    // overlap by a pixel so no seams show
    margin-right: -1px;
  }

  &__count {
    position: absolute;
    left: 24px;
    right: 24px;
    bottom: 24px;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    color: $ink;
    transition: opacity 0.3s ease, transform 0.6s $inout;

    span {
      font-family: $font-display;
      font-weight: 900;
      font-size: clamp(5rem, 22vw, 18rem);
      line-height: 0.8;
      letter-spacing: -0.06em;
      font-variant-numeric: tabular-nums;
    }

    small {
      font-family: $font-mono;
      font-size: 0.75rem;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      padding-bottom: 0.6rem;
    }
  }

  &--leave {
    .intro__bar {
      transform: translateY(-101%);
    }
    .intro__count {
      opacity: 0;
      transform: translateY(-40px);
    }
  }
}

/* ================================================================
 * 3D wall of cards
 * ============================================================== */
.wall {
  position: absolute;
  inset: 0;
  z-index: -2;
  pointer-events: none;
  perspective: 1400px;
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 20%, #000 58%, transparent 90%);
  mask-image: linear-gradient(180deg, transparent 0%, #000 20%, #000 58%, transparent 90%);

  &__plane {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 1500px;
    height: 1700px;
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 22px;
    transform-style: preserve-3d;
    transform:
      translate(-50%, -50%)
      rotateX(calc(52deg - var(--p) * 32deg + var(--my) * -5deg))
      rotateZ(calc(-24deg + var(--mx) * 4deg))
      scale(calc(1 + var(--p) * 0.35));
    opacity: 0;
    transition: opacity 1.6s ease 0.4s;
  }

  &__col {
    overflow: hidden;
  }

  &__track {
    display: flex;
    flex-direction: column;
    gap: 22px;
    animation: wall-up var(--speed) linear infinite;
  }

  &__col--down &__track {
    animation-direction: reverse;
  }
}

.is-in .wall__plane {
  opacity: 1;
}

@keyframes wall-up {
  from { transform: translateY(0); }
  to { transform: translateY(calc(-50% - 11px)); }
}

.tile {
  height: 200px;
  border-radius: 22px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: #fff;
  border: 1px solid color-mix(in srgb, #111113 8%, transparent);
  box-shadow: 0 1px 0 rgba(17, 17, 19, 0.03), 0 20px 40px -24px rgba(17, 17, 19, 0.18);
  color: $ink;

  &--tall { height: 290px; }

  &--ink {
    background: #111113;
    color: #f4f4ef;
    border-color: transparent;
    .tile__dot { background: $lime; }
  }

  &--lime {
    background: $lime;
    border-color: transparent;
  }

  &__top {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  &__no {
    font-family: $font-mono;
    font-size: 0.7rem;
    opacity: 0.5;
  }

  &__dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.85;
  }

  &__label {
    font-family: $font-display;
    font-weight: 700;
    font-size: 1.1rem;
    letter-spacing: -0.02em;
    line-height: 1.1;
  }
}

/* Minimal CSS-only glyphs that quietly animate */
.glyph {
  height: 48px;
  display: flex;
  align-items: flex-end;
  gap: 5px;

  i {
    display: block;
    background: currentColor;
  }

  &--bars i {
    width: 8px;
    border-radius: 3px;
    height: calc(20% + var(--g) * 12%);
    animation: g-bars 2.4s ease-in-out infinite;
    animation-delay: calc(var(--g) * -0.3s);
    transform-origin: bottom;
  }

  &--ring {
    position: relative;
    i { display: none; }
    &::before,
    &::after {
      content: '';
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 2px solid currentColor;
    }
    &::after {
      position: absolute;
      left: 22px;
      opacity: 0.4;
      animation: g-orbit 3s $inout infinite alternate;
    }
  }

  &--dots {
    display: grid;
    grid-template-columns: repeat(3, 10px);
    gap: 7px;
    align-content: end;
    i {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      animation: g-blink 1.8s ease-in-out infinite;
      animation-delay: calc(var(--g) * 0.15s);
    }
  }

  &--wave {
    align-items: center;
    i {
      width: 5px;
      height: 70%;
      border-radius: 4px;
      animation: g-wave 1.2s ease-in-out infinite;
      animation-delay: calc(var(--g) * -0.12s);
    }
  }

  &--grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    width: 60px;
    gap: 3px;
    i {
      height: 13px;
      border-radius: 3px;
      opacity: 0.18;
      animation: g-fill 3.6s steps(1) infinite;
      animation-delay: calc(var(--g) * 0.4s);
    }
  }

  &--pulse {
    i { display: none; }
    &::before {
      content: '';
      width: 100%;
      height: 2px;
      align-self: center;
      background: linear-gradient(90deg, currentColor 0 30%, transparent 30% 100%);
      background-size: 200% 100%;
      animation: g-scan 2s linear infinite;
    }
  }
}

@keyframes g-bars { 50% { transform: scaleY(0.35); } }
@keyframes g-orbit { to { transform: translateX(-22px); opacity: 0.9; } }
@keyframes g-blink { 50% { opacity: 0.15; } }
@keyframes g-wave { 50% { transform: scaleY(0.25); } }
@keyframes g-fill { 0%, 60% { opacity: 0.18; } 30% { opacity: 1; } }
@keyframes g-scan { to { background-position: -200% 0; } }

/* Soft paper glow behind the type so it stays readable over the wall */
.veil {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background: radial-gradient(ellipse 58% 62% at 50% 46%, color-mix(in srgb, #f4f4ef 92%, transparent) 40%, rgba(244, 244, 239, 0) 78%);
}

/* Lime spotlight that trails the cursor */
.spot {
  position: absolute;
  z-index: -1;
  left: 0;
  top: 0;
  width: 520px;
  height: 520px;
  margin: -260px 0 0 -260px;
  border-radius: 50%;
  pointer-events: none;
  background: radial-gradient(circle, color-mix(in srgb, #c6f432 70%, transparent) 0%, transparent 65%);
  mix-blend-mode: multiply;
  filter: blur(10px);
  transform: translate(var(--px), var(--py));
  opacity: 0;
  transition: opacity 0.5s ease;
}

.is-pointer .spot { opacity: 1; }

/* ================================================================
 * Foreground content
 * ============================================================== */
.hero__content {
  position: relative;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  transform: translateY(calc(var(--p) * -80px)) scale(calc(1 - var(--p) * 0.08));
  opacity: calc(1 - var(--p) * 1.4);
}

/* staggered fade-up for everything that isn't the name */
.rise {
  opacity: 0;
  transform: translateY(24px);
  filter: blur(6px);
  transition:
    opacity 0.9s ease,
    transform 1.1s $expo,
    filter 0.9s ease;
  transition-delay: calc(0.15s + var(--d) * 0.07s);
}

.is-in .rise {
  opacity: 1;
  transform: none;
  filter: none;
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 16px 8px 12px;
  border-radius: $radius-full;
  background: color-mix(in srgb, #fff 70%, transparent);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid color-mix(in srgb, #111113 10%, transparent);
  font-size: 0.82rem;
  font-weight: 600;
  color: $ink;
  margin-bottom: 22px;

  &__dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #22c55e;
    box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.6);
    animation: ping 2s ease-out infinite;
  }

  &__sep {
    width: 1px;
    height: 12px;
    background: color-mix(in srgb, #111113 20%, transparent);
  }

  &__muted { opacity: 0.55; font-weight: 500; }
}

@keyframes ping {
  to { box-shadow: 0 0 0 10px rgba(34, 197, 94, 0); }
}

/* ---- The name ------------------------------------------------- */
.name {
  font-family: $font-display;
  font-weight: 860;
  font-size: clamp(4.6rem, min(15.5vw, 20svh), 14rem);
  line-height: 0.84;
  letter-spacing: -0.055em;
  color: $ink;
  text-transform: uppercase;
  margin-bottom: 24px;
  user-select: none;

  &__line {
    display: flex;
    align-items: center;
    justify-content: center;
    // clip the letters while they rise out of the baseline
    clip-path: inset(-30% -20% 0 -20%);
    padding-bottom: 0.04em;

    &--1 {
      padding-left: 0.9em;

      @include respond(sm) { padding-left: 0.4em; }
    }
  }

  &__char {
    display: inline-block;
    font-variation-settings: 'wght' 860;
    transform: translateY(105%) rotate(6deg);
    transition:
      transform 1.2s $expo,
      font-variation-settings 0.35s ease;
    transition-delay: calc(var(--i) * 0.055s);
    will-change: transform;
  }

  &__badge {
    display: inline-grid;
    place-items: center;
    width: 0.62em;
    height: 0.62em;
    margin-left: 0.12em;
    border-radius: 50%;
    background: $ink;
    align-self: center;
    flex-shrink: 0;

    &-orb {
      width: 42%;
      height: 42%;
      border-radius: 50%;
      background: $lime;
      animation: orb 6s $inout infinite;
    }
  }
}

.is-in .name__char {
  transform: none;
}

// once the letters have landed, let the hover lift escape the clip
.is-in .name__line {
  animation: unclip 0s linear 1.8s forwards;
}
@keyframes unclip { to { clip-path: none; } }

// idle "breathing" wave across the letters for touch screens / no pointer
.is-in:not(.is-pointer) .name__char {
  animation: breathe 5.5s ease-in-out infinite;
  animation-delay: calc(2s + var(--i) * 0.18s);
}
.is-pointer .name__char {
  transition: transform 0.5s $expo, font-variation-settings 0.25s ease;
  transition-delay: 0s;
}

@keyframes breathe {
  0%, 100% { font-variation-settings: 'wght' 860; }
  50% { font-variation-settings: 'wght' 260; }
}

@keyframes orb {
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(55%, -55%) scale(0.7); }
  50% { transform: translate(0, 0) scale(1.25); }
  75% { transform: translate(-55%, 55%) scale(0.7); }
}

/* ---- Ticker --------------------------------------------------- */
.ticker {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  font-family: $font-display;
  font-weight: 700;
  font-size: clamp(1.4rem, 3.2vw, 2.4rem);
  letter-spacing: -0.03em;
  color: $ink;
  margin-bottom: 22px;

  &__lead { opacity: 0.45; }

  &__box {
    position: relative;
    display: inline-block;
    height: 1.35em;
    border-radius: 0.35em;
    background: $lime;
    overflow: hidden;
    transition: width 0.8s $expo;
  }

  &__word {
    display: inline-flex;
    padding: 0 0.35em;
    line-height: 1.35em;
    white-space: nowrap;
  }

  &__box &__word {
    position: absolute;
    left: 0;
    top: 0;
  }

  &__ch {
    display: inline-block;
  }

  &__measure {
    position: absolute;
    visibility: hidden;
    pointer-events: none;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
}

/* Vue <Transition> classes — each character rolls in like a slot reel */
.tick-enter-active .ticker__ch,
.tick-leave-active .ticker__ch {
  transition: transform 0.7s $expo, opacity 0.5s ease;
  transition-delay: calc(var(--c) * 0.022s);
}
.tick-enter-from .ticker__ch {
  transform: translateY(110%) rotateX(-80deg);
  opacity: 0;
}
.tick-leave-to .ticker__ch {
  transform: translateY(-110%) rotateX(80deg);
  opacity: 0;
}

.summary {
  max-width: 560px;
  font-size: 1.02rem;
  line-height: 1.7;
  color: color-mix(in srgb, #111113 62%, transparent);
  margin-bottom: 30px;
}

/* ---- Buttons -------------------------------------------------- */
.actions {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  justify-content: center;
}

.cta {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  height: 54px;
  padding: 0 26px;
  border-radius: $radius-full;
  font-weight: 600;
  font-size: 0.98rem;
  text-decoration: none;
  transition:
    transform 0.45s $expo,
    background-color 0.3s ease,
    color 0.3s ease,
    box-shadow 0.3s ease;

  &--ink {
    padding: 0 8px 0 26px;
    background: #111113;
    color: #f4f4ef;

    &:hover {
      color: #f4f4ef;
      box-shadow: 0 18px 40px -16px rgba(17, 17, 19, 0.5);
    }
  }

  &__arrow {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: $lime;
    color: #111113;
    transition: transform 0.5s $expo;
  }

  &--ink:hover &__arrow {
    transform: rotate(45deg) scale(1.08);
  }

  &--ghost {
    color: $ink;
    background: color-mix(in srgb, #fff 70%, transparent);
    border: 1px solid color-mix(in srgb, #111113 14%, transparent);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);

    &:hover {
      color: $ink;
      background: $lime;
      border-color: transparent;
    }
  }

  // Split pill: the label isn't a link; each format chip is its own download.
  &--resume {
    gap: 8px;
    padding: 0 8px 0 22px;

    &:hover {
      background: color-mix(in srgb, #fff 70%, transparent);
      border-color: color-mix(in srgb, #111113 14%, transparent);
    }

    span { margin-right: 4px; }
  }

  &__fmt {
    display: grid;
    place-items: center;
    height: 38px;
    padding: 0 14px;
    border-radius: $radius-full;
    font-size: 0.85rem;
    font-weight: 700;
    color: $ink;
    text-decoration: none;
    border: 1px solid color-mix(in srgb, #111113 14%, transparent);
    transition: background-color 0.25s ease, border-color 0.25s ease;

    &:hover {
      color: $ink;
      background: $lime;
      border-color: transparent;
    }
  }
}

/* ================================================================
 * Crossing marquee bands (skew with scroll velocity)
 * ============================================================== */
.bands {
  position: absolute;
  left: -5%;
  right: -5%;
  bottom: 40px;
  height: 130px;
  pointer-events: none;

  @include respond(md) {
    bottom: 30px;
  }
}

.band {
  position: absolute;
  left: 0;
  right: 0;
  overflow: hidden;
  padding: 14px 0;
  font-family: $font-display;
  font-weight: 800;
  font-size: 1.15rem;
  letter-spacing: -0.01em;
  text-transform: uppercase;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.8s ease 1s, transform 1.2s $expo 1s;

  &--ink {
    top: 10px;
    background: #111113;
    color: #f4f4ef;
    transform: rotate(-3deg) translateY(60px) skewX(calc(var(--vel) * -12deg));
    z-index: 1;
    i { color: $lime; }
  }

  &--lime {
    top: 64px;
    background: $lime;
    color: #111113;
    transform: rotate(2.5deg) translateY(60px) skewX(calc(var(--vel) * 12deg));
  }

  &__track {
    display: inline-flex;
    animation: band 28s linear infinite;

    &--rev {
      animation-direction: reverse;
      animation-duration: 22s;
    }
  }

  &__item {
    display: inline-flex;
    align-items: center;
    gap: 26px;
    padding-right: 26px;

    i {
      font-style: normal;
      font-size: 0.8em;
    }
  }
}

.is-in .band--ink {
  opacity: 1;
  transform: rotate(-3deg) skewX(calc(var(--vel) * -12deg));
}
.is-in .band--lime {
  opacity: 1;
  transform: rotate(2.5deg) skewX(calc(var(--vel) * 12deg));
}

@keyframes band {
  to { transform: translateX(-50%); }
}

/* ================================================================
 * Reduced motion: everything visible, nothing moving
 * ============================================================== */
.is-reduced {
  *,
  *::before,
  *::after {
    animation: none !important;
    transition: none !important;
  }
  .wall__plane { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .name__char,
  .rise {
    transform: none !important;
    opacity: 1 !important;
    filter: none !important;
  }
  .band { opacity: 1; }
}
</style>
