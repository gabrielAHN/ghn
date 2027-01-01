// @refresh reload
import { mount, StartClient } from "@solidjs/start/client";
import { startStats } from "./lib/stats";

mount(() => <StartClient />, document.getElementById("app")!);

// After the page is usable, and never a reason for it to break.
addEventListener("load", () => void startStats().catch(() => {}));
