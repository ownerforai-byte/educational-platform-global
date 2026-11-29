import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Welcome — NEB Study Platform",
  robots: { index: false, follow: false },
};

export default function NoAccountPage() {
  redirect("/welcome/join");
}
