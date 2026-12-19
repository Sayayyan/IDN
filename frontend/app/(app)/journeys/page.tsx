import { redirect } from "next/navigation";

/** Legacy alias: /journeys was renamed to /my-learning. */
export default function JourneysRedirect() {
  redirect("/my-learning");
}
