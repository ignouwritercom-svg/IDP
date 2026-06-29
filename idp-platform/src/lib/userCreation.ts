import { clerkClient } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { sendEmail, userCredentialsEmail, sendAdminNewUserRegistrationNotificationEmail } from "@/lib/ses";

// Generate a random 8-character password (excluding ambiguous characters)
export function generateRandomPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  let pwd = "";
  for (let i = 0; i < 8; i++) {
    pwd += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pwd;
}

interface CreateGuestUserResult {
  userId: string;
  clerkId: string;
  generatedPassword?: string | null;
}

export async function getOrCreateGuestUser(applicationData: {
  email: string;
  fullName: string;
  phone: string;
  country: string;
}): Promise<CreateGuestUserResult> {
  const { email, fullName, phone, country } = applicationData;

  console.log(`[userCreation] Processing guest user for: ${email}`);

  // 1. Check if user already exists in local database
  let dbUser = await prisma.user.findUnique({ where: { email } });

  if (dbUser) {
    console.log(`[userCreation] Existing user found in DB: ${dbUser.id}`);
    // User already exists — re-send credentials if we have a stored password
    if (dbUser.plainPassword) {
      try {
        await sendEmail(
          email,
          "Your Account Credentials 🔑 | Driving International Association",
          userCredentialsEmail(email, dbUser.plainPassword)
        );
        console.log(`[userCreation] Re-sent credentials email to ${email}`);
      } catch (emailErr) {
        console.error("[userCreation] Failed to re-send credentials email:", emailErr);
      }
    }
    return { userId: dbUser.id, clerkId: dbUser.clerkId, generatedPassword: dbUser.plainPassword };
  }

  let clerkId = "";
  let generatedPassword = "";

  const hasClerkKeys = !!process.env.CLERK_SECRET_KEY;

  if (hasClerkKeys) {
    try {
      // 2. Check if user already exists in Clerk
      const client = await clerkClient();
      const list = await client.users.getUserList({ emailAddress: [email] });

      if (list.data && list.data.length > 0) {
        clerkId = list.data[0].id;
        console.log(`[userCreation] Found existing Clerk user: ${clerkId}`);
      } else {
        // 3. Create user programmatically in Clerk
        generatedPassword = generateRandomPassword();
        console.log(`[userCreation] Creating new Clerk user with generated password`);

        const nameParts = fullName.trim().split(/\s+/);
        const firstName = nameParts[0] || "User";
        const lastName = nameParts.slice(1).join(" ") || undefined;

        const newClerkUser = await client.users.createUser({
          emailAddress: [email],
          password: generatedPassword,
          firstName,
          lastName,
          publicMetadata: { role: "user" },
        });
        clerkId = newClerkUser.id;
        console.log(`[userCreation] Created Clerk user: ${clerkId}`);
      }
    } catch (clerkErr) {
      console.error("[userCreation] Clerk user creation error:", clerkErr);
      if (process.env.NODE_ENV === "development") {
        clerkId = "dev_mock_clerk_id_" + Math.random().toString(36).substr(2, 9);
        generatedPassword = generateRandomPassword();
      } else {
        throw clerkErr;
      }
    }
  } else {
    clerkId = "dev_mock_clerk_id_" + Math.random().toString(36).substr(2, 9);
    generatedPassword = generateRandomPassword();
    console.log(`[userCreation] Dev Mode: Mocked Clerk user creation with ID ${clerkId}`);
  }

  // 4. Create User record in Prisma
  dbUser = await prisma.user.create({
    data: {
      clerkId,
      email,
      name: fullName,
      phone,
      country,
      plainPassword: generatedPassword || null,
    },
  });
  console.log(`[userCreation] Created DB user: ${dbUser.id}`);

  // 5. Send credentials email if we generated a password
  if (generatedPassword) {
    try {
      await sendEmail(
        email,
        "Your Account Credentials 🔑 | Driving International Association",
        userCredentialsEmail(email, generatedPassword)
      );
      console.log(`[userCreation] Credentials email sent to ${email}`);
    } catch (emailErr) {
      console.error("[userCreation] Failed to send credentials email:", emailErr);
    }
  } else {
    console.warn(`[userCreation] No password generated — credentials email skipped for ${email}`);
  }

  // 6. Notify admin about the new user registration
  try {
    await sendAdminNewUserRegistrationNotificationEmail({
      name: fullName,
      email,
      phone,
      country,
    });
    console.log(`[userCreation] Admin notified of new user registration: ${email}`);
  } catch (adminEmailErr) {
    console.error("[userCreation] Failed to send admin registration email:", adminEmailErr);
  }

  return { userId: dbUser.id, clerkId, generatedPassword: generatedPassword || null };
}
