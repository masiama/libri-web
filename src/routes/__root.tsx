import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/onest";
import "@fontsource-variable/unbounded";
import { useUser } from "@clerk/react";
import { Outlet, createRootRoute } from "@tanstack/react-router";
import { useEffect } from "react";

import { useFocusOnNavigate } from "#/lib/useFocusOnNavigate";

import "../styles.css";

const Root = () => {
  const { isLoaded } = useUser();
  useFocusOnNavigate();

  useEffect(() => {
    if (isLoaded) document.getElementById("splash")?.remove();
  }, [isLoaded]);

  return <Outlet />;
};

export const Route = createRootRoute({ component: Root });
