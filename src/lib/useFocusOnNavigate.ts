import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

// After a client-side navigation to another path, move focus to the page heading so keyboard and
// screen-reader users start at the top of the new page. Not on the first load or on search changes.
export const useFocusOnNavigate = () => {
  const router = useRouter();

  useEffect(
    () =>
      router.subscribe("onRendered", ({ fromLocation, pathChanged }) => {
        if (!fromLocation || !pathChanged) return;
        const target =
          document.querySelector<HTMLElement>("h1") ?? document.querySelector<HTMLElement>("main");
        if (!target) return;
        if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
        target.focus();
      }),
    [router],
  );
};
