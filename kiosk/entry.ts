import { createRoot } from "react-dom/client";
import { createElement } from "react";
import { Root } from "@kiosk/root";

const node = document.getElementById("app")!;
const root = createRoot(node);
root.render(createElement(Root));
