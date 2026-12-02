import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = (basepath?: string) => {
  const resolvedBase =
    basepath ?? (import.meta.env.BASE_URL.replace(/\/$/, "") || "/");

  return createRouter({
    routeTree,
    basepath: resolvedBase,
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });
};
