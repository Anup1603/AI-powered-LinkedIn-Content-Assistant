import { redirect } from "next/navigation";

// Settings is a sub-sidebar section; the Account group is the default landing.
export default function SettingsPage() {
  redirect("/settings/account");
}
