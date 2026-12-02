import { ViewTransition, type ReactNode } from "react";

export default function RouteTemplate({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <ViewTransition default="none" enter="portfolio-route" exit="portfolio-route">
      {children}
    </ViewTransition>
  );
}
