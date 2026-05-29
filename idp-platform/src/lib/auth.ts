import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";

export async function requireRole(role: "ADMIN" | "PARTNER" | "USER") {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  let user = await prisma.user.findUnique({
    where: { clerkId: userId },
  });

  // Auto-provision user in the database if they don't exist
  if (!user) {
    const clerkUser = await currentUser();
    if (clerkUser) {
      const email = clerkUser.emailAddresses[0]?.emailAddress;
      
      if (email) {
        // Link real Clerk ID to pre-seeded user record if they match by email
        user = await prisma.user.findUnique({ where: { email } });
        if (user) {
          user = await prisma.user.update({
            where: { id: user.id },
            data: { clerkId: userId },
          });
        }
      }

      if (!user) {
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@drivinginternationalassociation.com';
        const isSystemAdmin = email?.toLowerCase() === adminEmail.toLowerCase();

        user = await prisma.user.create({
          data: {
            clerkId: userId,
            email: email || '',
            name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || 'User',
            role: isSystemAdmin ? 'ADMIN' : 'USER',
          },
        });
      }
    }
  }

  // Auto-promote if the email matches the admin email configuration
  if (user && user.role !== "ADMIN") {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@drivinginternationalassociation.com';
    if (user.email.toLowerCase() === adminEmail.toLowerCase()) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { role: 'ADMIN' },
      });
    }
  }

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

  let user = await prisma.user.findUnique({
    where: { clerkId: userId },
  });

  // Auto-provision user in the database if they don't exist
  if (!user) {
    const clerkUser = await currentUser();
    if (clerkUser) {
      const email = clerkUser.emailAddresses[0]?.emailAddress;

      if (email) {
        // Link real Clerk ID to pre-seeded user record if they match by email
        user = await prisma.user.findUnique({ where: { email } });
        if (user) {
          user = await prisma.user.update({
            where: { id: user.id },
            data: { clerkId: userId },
          });
        }
      }

      if (!user) {
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@drivinginternationalassociation.com';
        const isSystemAdmin = email?.toLowerCase() === adminEmail.toLowerCase();

        user = await prisma.user.create({
          data: {
            clerkId: userId,
            email: email || '',
            name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || 'User',
            role: isSystemAdmin ? 'ADMIN' : 'USER',
          },
        });
      }
    }
  }

  // Auto-promote if the email matches the admin email configuration
  if (user && user.role !== "ADMIN") {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@drivinginternationalassociation.com';
    if (user.email.toLowerCase() === adminEmail.toLowerCase()) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { role: 'ADMIN' },
      });
    }
  }

  return !!(user && user.role === role);
}
