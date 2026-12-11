import { loadStyle, create } from "./index.js";

const tooltip = create("div", "#tooltip");

let frameId = null;
let width = 0,
    height = 0;

const clamp = (value, min, max) => value < min ? min : value > max ? max : value;

/**
 * @param {PointerEvent} ev 
 */
function mouseEventHandler(ev) {
  const target = ev.target;
  if(!(target instanceof Element)) return;

  const text = target.getAttribute("text");
  if(!text) return;

  switch(ev.type) {
    case "pointerout":
    tooltip.removeClass("show");
    break;

    case "pointerover":
    tooltip.setHTML(text).addClass("show");
    const rect = tooltip.raw.getBoundingClientRect();
    width = rect.width / 2;
    height = rect.height / 2;

    case "pointermove":
    if(frameId) break;

    frameId = requestAnimationFrame(() => {
      tooltip
        .setStyle("left", clamp(ev.clientX, width, window.innerWidth - width - 9) + "px")
        .setStyle("top", clamp(ev.clientY, height * 2, window.innerHeight) + "px");

      frameId = null;
    });
  }
}

document.addEventListener("pointerover", mouseEventHandler);
document.addEventListener("pointerout", mouseEventHandler);
document.addEventListener("pointermove", mouseEventHandler);

loadStyle("tooltip").then(() => {
  tooltip.appendTo(document.body);
});

export {};
