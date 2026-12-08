import { lazy } from "react";

export const Editor = lazy(
  () => import("legacy/components/editor/FabricEditor"),
);
export const Packaging = lazy(
  () => import("legacy/components/customizer/Box3DCustomizer"),
);
export const Laser = lazy(() => import("legacy/app/(shop)/laser-cutting/page"));
