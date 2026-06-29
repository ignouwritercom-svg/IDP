import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";

export async function requireRole(role: "ADMIN" | "PARTNER" | "USER") {
  if (process.env.NODE_ENV === "development") {
    const adminEmail = process.env.ADMIN_EMAIL || "diaofficial101@gmail.com";
    let user = await prisma.user.findFirst({
      where: { role },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          clerkId: "dev_mock_clerk_id_" + role.toLowerCase(),
          email: role === "ADMIN" ? adminEmail : `${role.toLowerCase()}@example.com`,
          name: `Dev Mock ${role}`,
          role: role,
        },
      });
    }
    return user;
  }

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
        const adminEmails = adminEmail.split(',').map(e => e.trim().toLowerCase());
        const isSystemAdmin = email ? adminEmails.includes(email.toLowerCase()) : false;

        user = await prisma.user.create({
          data: {
            clerkId: userId,
            email: email || '',
            name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || 'User',
            role: isSystemAdmin ? 'ADMIN' : 'USER',
          },
        });

        // Notify admin of new user registration
        try {
          const { sendAdminNewUserRegistrationNotificationEmail } = await import("./ses");
          await sendAdminNewUserRegistrationNotificationEmail({
            name: user.name,
            email: user.email,
            phone: user.phone,
            country: user.country,
          });
        } catch (emailErr) {
          console.error("[auth] Failed to send new user registration email to admin:", emailErr);
        }
      }
    }
  }

  // Auto-promote if the email matches the admin email configuration
  if (user && user.role !== "ADMIN") {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@drivinginternationalassociation.com';
    const adminEmails = adminEmail.split(',').map(e => e.trim().toLowerCase());
    if (adminEmails.includes(user.email.toLowerCase())) {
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
  if (process.env.NODE_ENV === "development") {
    return true;
  }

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
        const adminEmails = adminEmail.split(',').map(e => e.trim().toLowerCase());
        const isSystemAdmin = email ? adminEmails.includes(email.toLowerCase()) : false;

        user = await prisma.user.create({
          data: {
            clerkId: userId,
            email: email || '',
            name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || 'User',
            role: isSystemAdmin ? 'ADMIN' : 'USER',
          },
        });

        // Notify admin of new user registration
        try {
          const { sendAdminNewUserRegistrationNotificationEmail } = await import("./ses");
          await sendAdminNewUserRegistrationNotificationEmail({
            name: user.name,
            email: user.email,
            phone: user.phone,
            country: user.country,
          });
        } catch (emailErr) {
          console.error("[auth api] Failed to send new user registration email to admin:", emailErr);
        }
      }
    }
  }

  // Auto-promote if the email matches the admin email configuration
  if (user && user.role !== "ADMIN") {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@drivinginternationalassociation.com';
    const adminEmails = adminEmail.split(',').map(e => e.trim().toLowerCase());
    if (adminEmails.includes(user.email.toLowerCase())) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { role: 'ADMIN' },
      });
    }
  }

  return !!(user && user.role === role);
}
