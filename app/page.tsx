import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyToken, AUTH_COOKIE_NAME } from "@/lib/auth";

export default function Home() {
  const token = cookies().get(AUTH_COOKIE_NAME)?.value;
  const user = token ? verifyToken(token) : null;

  if (user) {
    redirect("/dashboard");
  } else {
    redirect("/login");
  }
}
