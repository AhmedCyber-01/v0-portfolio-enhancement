/* How far the scroll is through the tunnel, 0 to 1. data-flight is its length in screens. */
export function flight() {
  const stage = document.getElementById("stage")
  if (!stage) return 1
  const screens = Number(stage.dataset.flight)
  const length = screens ? screens * window.innerHeight : stage.offsetHeight - window.innerHeight
  return Math.min(1, Math.max(0, (window.scrollY - stage.offsetTop) / Math.max(1, length)))
}

/* The tunnel is over and the section behind it is fully in. */
export function landed() {
  const flying = document.querySelector("#stage.fly")
  return flying ? flight() > 0.77 : window.scrollY > window.innerHeight * 0.6
}
