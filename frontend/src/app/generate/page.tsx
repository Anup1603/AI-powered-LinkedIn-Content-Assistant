import { redirect } from "next/navigation";

// The old Generate page now lives at /posts/new (the dedicated Create-Post route).
export default function GeneratePage() {
  redirect("/posts/new");
}
