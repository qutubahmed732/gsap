gsap.registerPlugin(ScrollTrigger);

// 1. Initialize Lenis Smooth Scroll & sync with GSAP Ticker
const lenis = new Lenis();
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// 2. Central Configuration Object
const config = {
  pinScreens: 3,
  cardInset: 28,
  cardRadius: 24,
  cropStart: { top: 34, bottom: 34, left: 30, right: 30 },
  cropEnd: { top: 8, bottom: 8, left: 6, right: 6 },
  tagsStartProgress: 0.15,
  tagsEndProgress: 0.88,
  tagDuration: 0.18
};

// 3. Element References
const spotlight = document.getElementById("spotlight");
const card = document.getElementById("spotlightCard");
const tagsWrapper = document.getElementById("tagsWrapper");
const openBracket = document.getElementById("openBracket");
const closeBracket = document.getElementById("closeBracket");

const allTags = Array.from(document.querySelectorAll(".pill-tag"));
const firstTag = allTags[0];
const lastTag = allTags[allTags.length - 1];

// Sort copy of tags by data-order attribute
const sortedTags = [...allTags].sort(
  (a, b) => Number(a.dataset.order) - Number(b.dataset.order)
);

// 4. GSAP Utilities & Easing Functions
const clamp01 = gsap.utils.clamp(0, 1);
const lerp = gsap.utils.interpolate;
const frameEase = gsap.parseEase("power2.inOut");
const tagEase = gsap.parseEase("power2.out");

// 5. Set Initial CSS Variables & Bracket Positions
function setInitialState() {
  card.style.setProperty("--card-inset", `${config.cardInset}px`);
  card.style.setProperty("--card-radius", `${config.cardRadius}px`);
  card.style.setProperty("--top", `${config.cropStart.top}%`);
  card.style.setProperty("--bottom", `${config.cropStart.bottom}%`);
  card.style.setProperty("--left", `${config.cropStart.left}%`);
  card.style.setProperty("--right", `${config.cropStart.right}%`);

  const bracketWidth = openBracket.offsetWidth || 24;
  gsap.set(openBracket, {
    xPercent: -50,
    yPercent: -50,
    x: -bracketWidth
  });
  gsap.set(closeBracket, {
    xPercent: -50,
    yPercent: -50,
    x: bracketWidth
  });
}

setInitialState();

// 6. ScrollTrigger 1: Card Rises & Expands to Fill Screen
ScrollTrigger.create({
  trigger: spotlight,
  start: "top bottom",
  end: "top top",
  scrub: true,
  onUpdate: (self) => {
    const shape = 1 - self.progress;
    card.style.setProperty("--card-inset", `${config.cardInset * shape}px`);
    card.style.setProperty("--card-radius", `${config.cardRadius * shape}px`);
  }
});

// 7. ScrollTrigger 2: Pin Section & Animate Crop Box, Brackets, and Tags
ScrollTrigger.create({
  trigger: spotlight,
  start: "top top",
  end: () => `+=${window.innerHeight * config.pinScreens}`,
  pin: true,
  scrub: true,
  invalidateOnRefresh: true,
  onUpdate: (self) => {
    const p = self.progress;
    const easedFrame = frameEase(p);

    // Update 4 CSS variables for crop box lines, handles, and split text
    card.style.setProperty("--top", `${lerp(config.cropStart.top, config.cropEnd.top, easedFrame)}%`);
    card.style.setProperty("--bottom", `${lerp(config.cropStart.bottom, config.cropEnd.bottom, easedFrame)}%`);
    card.style.setProperty("--left", `${lerp(config.cropStart.left, config.cropEnd.left, easedFrame)}%`);
    card.style.setProperty("--right", `${lerp(config.cropStart.right, config.cropEnd.right, easedFrame)}%`);

    // Calculate bracket start & target coordinates
    const bracketWidth = openBracket.offsetWidth || 24;
    const wrapperCenterX = tagsWrapper.offsetWidth / 2;
    const wrapperCenterY = tagsWrapper.offsetHeight / 2;

    const firstTagLeft = firstTag.offsetLeft;
    const firstTagCenterY = firstTag.offsetTop + firstTag.offsetHeight / 2;

    const lastTagRight = lastTag.offsetLeft + lastTag.offsetWidth;
    const lastTagCenterY = lastTag.offsetTop + lastTag.offsetHeight / 2;

    const openTargetX = firstTagLeft - wrapperCenterX - bracketWidth * 0.75;
    const openTargetY = firstTagCenterY - wrapperCenterY;

    const closeTargetX = lastTagRight - wrapperCenterX + bracketWidth * 0.75;
    const closeTargetY = lastTagCenterY - wrapperCenterY;

    gsap.set(openBracket, {
      x: lerp(-bracketWidth, openTargetX, easedFrame),
      y: lerp(0, openTargetY, easedFrame)
    });

    gsap.set(closeBracket, {
      x: lerp(bracketWidth, closeTargetX, easedFrame),
      y: lerp(0, closeTargetY, easedFrame)
    });

    // Staggered pill tag reveal sorted by data-order
    const staggerRange =
      config.tagsEndProgress - config.tagsStartProgress - config.tagDuration;

    sortedTags.forEach((tag, index) => {
      const ratio = sortedTags.length > 1 ? index / (sortedTags.length - 1) : 0;
      const start = config.tagsStartProgress + ratio * staggerRange;
      const rawProgress = clamp01((p - start) / config.tagDuration);
      const easedTag = tagEase(rawProgress);

      tag.style.opacity = easedTag;
      tag.style.transform = `scale(${lerp(0.33, 1, easedTag)})`;
      tag.style.filter = `blur(${lerp(8, 0, easedTag)}px)`;
    });
  }
});
