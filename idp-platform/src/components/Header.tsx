import { auth } from "@clerk/nextjs/server";
import { HeaderClient } from "./HeaderClient";

export async function Header() {
  const { userId } = await auth();

  return <HeaderClient userId={userId} />;
}

