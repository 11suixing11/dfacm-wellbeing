import { createRoot, type Root } from "react-dom/client";
import { WellbeingStation } from "../../src/components/wellbeing/wellbeing-station";
import "../../src/app/styles/wellbeing.css";

let mountedElement: HTMLElement | null = null;
let mountedRoot: Root | null = null;

function mountStation() {
  const element = document.getElementById("dfacm-wellbeing-root");
  if (element === mountedElement) return;
  if (mountedRoot) {
    mountedRoot.unmount();
    if (mountedElement) delete mountedElement.dataset.mounted;
    mountedRoot = null;
    mountedElement = null;
  }
  if (!element) return;
  element.dataset.mounted = "true";
  mountedElement = element;
  mountedRoot = createRoot(element);
  mountedRoot.render(<WellbeingStation embedded />);
}

mountStation();
const observer = new MutationObserver(mountStation);
observer.observe(document.body, { childList: true, subtree: true });
