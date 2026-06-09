import { redirect } from "next/navigation";

// The old Generate page is now the Posts hub. Opening /generate launches the
// Create-Post flow directly (the modal auto-opens via the ?create=1 param).
export default function GeneratePage() {
  redirect("/posts?create=1");
}
