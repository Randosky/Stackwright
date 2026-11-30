import { evaluate } from "./evaluate";

self.addEventListener("message", (event: MessageEvent<unknown>) => {
  if (typeof event.data === "string") {
    self.postMessage(evaluate(event.data));
  }
});
