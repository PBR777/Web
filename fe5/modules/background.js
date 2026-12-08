import { loadStyle, create } from "./index.js";

function init() {
  const STAR_SIZE = 256;

  const {promise: starImgLoadPromise, resolve, reject} = Promise.withResolvers();

  const starPNG = create("canvas").for(star => {
    star.width = star.height = STAR_SIZE;
    const starImg = new Image();

    starImgLoadPromise
      .then(() => star.getContext("2d").drawImage(starImg, 0, 0, STAR_SIZE, STAR_SIZE))
      .finally(() => URL.revokeObjectURL(starImg.src));

    starImg.onload = resolve;
    starImg.onerror = reject;
    starImg.src = URL.createObjectURL(new Blob(['<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><defs><linearGradient x1="240" y1="143.625" x2="240" y2="216.375" gradientUnits="userSpaceOnUse" id="b"><stop offset="0" stop-color="#ffffdf" stop-opacity="0"/><stop offset=".5" stop-color="#ffffdf" stop-opacity=".12"/><stop offset="1" stop-color="#ffffdf" stop-opacity="0"/></linearGradient><linearGradient x1="271.502" y1="161.813" x2="208.499" y2="198.187" gradientUnits="userSpaceOnUse" id="c"><stop offset="0" stop-color="#ffffdf" stop-opacity="0"/><stop offset=".5" stop-color="#ffffdf" stop-opacity=".12"/><stop offset="1" stop-color="#ffffdf" stop-opacity="0"/></linearGradient><linearGradient x1="271.502" y1="198.188" x2="208.499" y2="161.813" gradientUnits="userSpaceOnUse" id="d"><stop offset="0" stop-color="#ffffdf" stop-opacity="0"/><stop offset=".5" stop-color="#ffffdf" stop-opacity=".12"/><stop offset="1" stop-color="#ffffdf" stop-opacity="0"/></linearGradient><radialGradient cx="240" cy="180" r="21.179" fx="240" fy="180" gradientUnits="userSpaceOnUse" id="a"><stop offset="0" stop-color="#ffffdf" stop-opacity="0"/><stop offset=".28" stop-color="#ffffdf" stop-opacity=".1"/><stop offset="1" stop-color="#ffffdf" stop-opacity="0"/></radialGradient></defs><g stroke-linecap="round" stroke-linejoin="round" stroke-miterlimit="10"><path d="M41.701 42.263l-8.55-3.033-1.65 8.922-1.648-8.922-8.551 3.033 6.902-5.889-6.902-5.888 8.55 3.033 1.65-8.922 1.648 8.922 8.551-3.033-6.902 5.888z" fill-opacity=".079" fill="#ffffdf"/><path d="M31.501 43.946l-1.06-5.736-5.497 1.95 4.437-3.786-4.437-3.785 5.497 1.95 1.06-5.736 1.06 5.735 5.498-1.95-4.438 3.786 4.438 3.786-5.498-1.95z" fill="#fff"/><path d="M34.3 41.222l-2.799-3.28-2.798 3.28 1.441-4.064-4.24-.784 4.24-.783-1.441-4.064 2.798 3.28 2.8-3.28-1.442 4.064 4.24.783-4.24.784z" fill-opacity=".16" fill="#fff"/><path d="M218.821 180c0-11.697 9.482-21.179 21.18-21.179 11.696 0 21.178 9.482 21.178 21.179s-9.482 21.179-21.179 21.179-21.179-9.482-21.179-21.179z" fill="url(#a)" transform="translate(-208.499 -143.625)"/><path d="M240 216.375L238.533 180 240 143.626 241.467 180z" fill="url(#b)" transform="translate(-208.499 -143.625)"/><path d="M208.499 198.187l30.768-19.457 32.234-16.917-30.768 19.458z" fill="url(#c)" transform="translate(-208.499 -143.625)"/><path d="M208.499 161.813l32.234 16.917 30.768 19.457-32.234-16.917z" fill="url(#d)" transform="translate(-208.499 -143.625)"/></g></svg>'], {type: "image/svg+xml"}));
  }).raw;

  return async function initCanvas(seed, starCount = 256) {
    const canvasDiv = create("div", "#background-div");

    const canvas = create("canvas", "#background")
      .appendTo(canvasDiv)
      .raw;

    const ctx = canvas.getContext("2d");

    if(!ctx) return console.error("Canvas is not supported in this browser.");

    try {
      await starImgLoadPromise;
    } catch {
      return console.error("star.svg load failed.");
    }

    seed ??= (Math.random() - 0.5) * 65536 | 0;
    const random = () => {
      seed = seed * 1664525 + 1013904223 | 0;
      return seed / 4294967296 + 0.5;
    };

    const stars = new Float16Array(starCount * 4);
    for(let i = 0; i < stars.length; ) {
      stars[i++] = random();
      stars[i++] = random();
      stars[i++] = random() * 96 + 40;
      stars[i++] = random() * 0.003 + 0.0009;
    }

    let resized = true;

    new ResizeObserver(() => resized = true)
      .observe(canvas);

    canvasDiv.appendTo(document.body);

    let starSizeFactor = 0;
    const tick = t => {
      if(resized) {
        resized = false;
        canvas.width  = canvas.clientWidth;
        canvas.height = canvas.clientHeight;

        starSizeFactor = Math.min(canvas.width, canvas.height);
      }

      const scrollOffset = window.scrollY / canvas.height * 10;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for(let i = 0; i < stars.length; i += 4) {
        const starSize = starSizeFactor / stars[i + 2];

        ctx.globalAlpha = (Math.sin(t * stars[i + 3]) * 0.5 + 0.5) * 0.3 + 0.7;

        const x = stars[i] * canvas.width - starSize * 0.5;
        const y = ((stars[i + 1] - scrollOffset / stars[i + 2]) % 1 + 1) % 1 * canvas.height - starSize * 0.5;

        ctx.drawImage(starPNG, x, y, starSize, starSize);
      }
      
      requestAnimationFrame(tick);
    }

    tick(0);
  }
}

if(!document.querySelector("meta[name='no-background']")) {
  const initCanvas = init();

  loadStyle("background").then(() => {

    const url = location.pathname;
    let urlHash = 0;
    for(let i = url.length - 1; i >= 0; i--) {
      urlHash = urlHash + url.charCodeAt(i) * i | 0;
    }

    initCanvas(urlHash * -2156926 + 137697 | 0);
  });
}


export {};
