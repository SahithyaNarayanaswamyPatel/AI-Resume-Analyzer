import { createRoot } from "react-dom/client";
import React from "react";
import Toast from "./toast";

export function toast({ title, description }) {
  const container = document.createElement("div");
  document.body.appendChild(container);

  const root = createRoot(container);

  const remove = () => {
    root.unmount();
    container.remove();
  };

  root.render(<Toast title={title} description={description} onClose={remove} />);
}
