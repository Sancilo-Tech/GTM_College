import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LazyMotion, domAnimation } from "framer-motion";
import { getRouter } from "./router";
import "./styles.css";

/*
 * Each page's code is fetched when it is first opened. A tab left open across a
 * new deployment may ask for a file that no longer exists; reload once to pick
 * up the new version instead of showing an error. (The time stamp stops a loop
 * if the reload does not help.)
 */
window.addEventListener("vite:preloadError", (event) => {
  const key = "gtm:reloaded-for-new-version";
  if (Date.now() - Number(sessionStorage.getItem(key) ?? 0) < 30_000) return;
  sessionStorage.setItem(key, String(Date.now()));
  event.preventDefault();
  window.location.reload();
});

// One cache for the whole app: the router's loaders and every screen share it.
const queryClient = new QueryClient();
const router = getRouter(queryClient);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {/* Animated elements are `m.*`; only the animation features the site uses are bundled. */}
    <QueryClientProvider client={queryClient}>
      <LazyMotion features={domAnimation}>
        <RouterProvider router={router} />
      </LazyMotion>
    </QueryClientProvider>
  </React.StrictMode>,
);
