import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { PagePending } from "./components/site/PagePending";

export const getRouter = (queryClient?: QueryClient) => {
  const qc = queryClient ?? new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient: qc },
    scrollRestoration: true,
    // A new page opens at its top straight away. (The stylesheet makes in-page
    // jumps glide; without this, every page change glided up from wherever the
    // last page was scrolled to.)
    scrollRestorationBehavior: "instant",
    defaultPreloadStaleTime: 0,

    // Pages are not preloaded by the router: several of them check a sign-in
    // before loading, and that check must only ever run when the page is really
    // opened. Their code alone is fetched ahead of the click (LinkCodePreloader).

    // A page that is ready within a quarter of a second simply appears (the bar
    // across the top already shows the tap was taken). Past that, its placeholder
    // replaces the old screen, and stays just long enough not to flicker.
    defaultPendingComponent: PagePending,
    defaultPendingMs: 250,
    defaultPendingMinMs: 150,
  });

  return router;
};
