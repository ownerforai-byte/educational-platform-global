import { ViewTransition, type ReactNode } from "react";

const navigationClasses = {
  default: "page-soft",
  "auth-forward": "auth-forward",
  "auth-back": "auth-back",
};

export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={navigationClasses}
      exit={navigationClasses}
      default="page-soft"
    >
      {children}
    </ViewTransition>
  );
}
