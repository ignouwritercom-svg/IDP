import { clerkClient } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { sendEmail, userCredentialsEmail } from "@/lib/ses";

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
}

export async function getOrCreateGuestUser(applicationData: {
  email: string;
  fullName: string;
  phone: string;
  country: string;
}): Promise<CreateGuestUserResult> {
  const { email, fullName, phone, country } = applicationData;

  // 1. Check if user already exists in local database
  let dbUser = await prisma.user.findUnique({
    where: { email },
  });

  if (dbUser) {
    return { userId: dbUser.id, clerkId: dbUser.clerkId };
  }

  // 2. Check if user already exists in Clerk
  const client = await clerkClient();
  const list = await client.users.getUserList({ emailAddress: [email] });
  let clerkId = "";
  let generatedPassword = "";

  if (list.data && list.data.length > 0) {
    clerkId = list.data[0].id;
  } else {
    // 3. Create user programmatically in Clerk
    generatedPassword = generateRandomPassword();
    
    const nameParts = fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || "User";
    const lastName = nameParts.slice(1).join(" ") || " ";

    const newClerkUser = await client.users.createUser({
      emailAddress: [email],
      password: generatedPassword,
      firstName,
      lastName,
      publicMetadata: { role: "user" },
    });
    clerkId = newClerkUser.id;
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

  // 5. Send credentials email if we generated a password
  if (generatedPassword) {
    try {
      await sendEmail(
        email,
        "Your Account Credentials 🔑 | Driving International Association",
        userCredentialsEmail(email, generatedPassword)
      );
      console.log(`Credentials email sent to ${email}`);
    } catch (emailErr) {
      console.error("Failed to send credentials email:", emailErr);
    }
  }

  return { userId: dbUser.id, clerkId };
}
