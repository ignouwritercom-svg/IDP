import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";

export async function requireRole(role: "ADMIN" | "PARTNER" | "USER") {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
  });

  if (!user || user.role !== role) {
    if (role === "ADMIN") {
      redirect("/dashboard");
    } else if (role === "PARTNER") {
      redirect("/dashboard");
    } else {
      redirect("/");
    }
  }

  return user;
}

export async function checkRoleApi(role: "ADMIN" | "PARTNER" | "USER"): Promise<boolean> {
  const { userId } = await auth();
  if (!userId) return false;

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
  });

  return !!(user && user.role === role);
}
