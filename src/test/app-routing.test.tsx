import { describe, expect, it } from "vitest";
import { rootRouteId } from "@tanstack/react-router";
import { getRouter } from "@/router";

describe("App routing", () => {
  it("matches the dedicated /projects archive directly", () => {
    const router = getRouter("/");
    expect(router.matchRoutes("/projects").at(-1)?.routeId).toBe("/projects");
  });

  it("matches a page for / instead of falling back to not found", () => {
    const router = getRouter("/");
    const matches = router.matchRoutes("/");
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("resolves and matches /projects cleanly under GitHub Pages basepath", () => {
    const router = getRouter("/alwin-vj-portfolio");
    const projectsLoc = router.buildLocation({
      to: "/projects",
      search: { category: "Computer Vision" },
    });
    expect(projectsLoc.publicHref).toBe("/alwin-vj-portfolio/projects?category=Computer+Vision");
    expect(router.matchRoutes(projectsLoc.pathname, projectsLoc.search).at(-1)?.routeId).toBe("/projects");

    const parsed = router.parseLocation({
      href: "/alwin-vj-portfolio/projects",
      pathname: "/alwin-vj-portfolio/projects",
      search: "",
      hash: "",
      state: { __TSR_index: 0 },
    });
    expect(parsed.pathname).toBe("/projects");
    expect(router.matchRoutes(parsed.pathname).at(-1)?.routeId).toBe("/projects");

    const parsedHome = router.parseLocation({
      href: "/alwin-vj-portfolio/",
      pathname: "/alwin-vj-portfolio/",
      search: "",
      hash: "",
      state: { __TSR_index: 0 },
    });
    expect(router.matchRoutes(parsedHome.pathname).at(-1)?.routeId).not.toBe(rootRouteId);
  });
});
