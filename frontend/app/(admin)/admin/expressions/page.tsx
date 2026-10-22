import { redirect } from "next/navigation";

/**
 * Expressions are managed inside each lesson. Keep the old admin URL working
 * for bookmarks and links created before the global page was removed.
 */
export default function AdminExpressionsRedirect() {
  redirect("/admin/lessons");
}
