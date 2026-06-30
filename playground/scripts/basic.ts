import { signal } from "../../src/core/signal.js";

const counter = signal(0);

const value = document.querySelector<HTMLSpanElement>("#value")!;
const log = document.querySelector<HTMLPreElement>("#log")!;

function write(message: string) {
  log.textContent += message + "\n";
}

function render() {
  value.textContent = String(counter.get());
}

render();

const unsubscribe = counter.subscribe((next, prev) => {
  write(`listener: ${prev ?? "undefined"} → ${next}`);

  render();
});

document.querySelector("#inc")!.addEventListener("click", () => {
  write("");

  write("set(value + 1)");

  counter.set(counter.get() + 1);
});

document.querySelector("#random")!.addEventListener("click", () => {
  write("");

  write("set(random)");

  counter.set(Math.floor(Math.random() * 100));
});

document.querySelector("#unsubscribe")!.addEventListener("click", () => {
  unsubscribe();

  write("");

  write("listener unsubscribed");
});
