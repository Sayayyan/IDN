import { redirect } from "next/navigation";

/** Legacy alias: /cultural-progress was renamed to /passport. */
export default function CulturalProgressRedirect() {
  redirect("/passport");
}
