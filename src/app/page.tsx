import { redirect } from "next/navigation";

// `/` goes to the projects list; the route guard sends a logged-out visitor
// on to /login (PRD 9.1).
export default function Home() {
  redirect("/projects");
}
