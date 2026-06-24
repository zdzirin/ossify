import { redirect } from "next/navigation";

export default function SlashPage() {
    return redirect("/signin");
}