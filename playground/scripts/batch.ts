import { batch, signal } from "../../src";

const first = signal(0);
const second = signal(0);

const signalA = document.querySelector("#a")!;
const signalB = document.querySelector("#b")!;
const calls = document.querySelector("#calls")!;
const log = document.querySelector("#log")!;
const checkbox = document.querySelector<HTMLInputElement>("#use-batch")!;

let listenerCalls = 0;

function write(text: string) {
  log.textContent += text + "\n";
}

function render() {
  signalA.textContent = String(first.get());
  signalB.textContent = String(second.get());
  calls.textContent = String(listenerCalls);
}

function sharedListener() {
  listenerCalls++;

  write(`shared listener (${listenerCalls})`);

  render();
}

first.listen(sharedListener);
second.listen(sharedListener);

render();

document.querySelector("#update")!.addEventListener("click", () => {
  write("");
  write(`=== ${checkbox.checked ? "batch()" : "without batch()"} ===`);

  if (checkbox.checked) {
    batch(() => {
      write("A.set()");
      first.set(first.get() + 1);

      write("B.set()");
      second.set(second.get() + 1);
    });
  } else {
    write("A.set()");
    first.set(first.get() + 1);

    write("B.set()");
    second.set(second.get() + 1);
  }
});

document.querySelector("#reset")!.addEventListener("click", () => {
  location.reload();
});
