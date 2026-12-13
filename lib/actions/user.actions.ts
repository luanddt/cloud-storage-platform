"use server";

import { ID, Query } from "node-appwrite";

import { avatarPlaceholderUrl } from "@/constants";
import { createAdminClient } from "@/lib/appwrite";
import { appwriteConfig } from "@/lib/appwrite/config";
import { normalizeEmail } from "@/lib/utils";
import { CreateAccountProps, LoginProps } from "@/types";

const getUserByEmail = async (email: string) => {
  const { tablesDB } = await createAdminClient();

  const result = await tablesDB.listRows(
    appwriteConfig.databaseId,
    appwriteConfig.usersTableId,
    [Query.equal("email", normalizeEmail(email)), Query.limit(1)],
  );

  return result.rows[0] ?? null;
};

export const sendEmailOTP = async ({
  email,
  accountId,
}: {
  email: string;
  accountId?: string;
}) => {
  try {
    const { account } = await createAdminClient();

    const session = await account.createEmailToken(
      accountId ?? ID.unique(),
      normalizeEmail(email),
    );

    return session.userId;
  } catch (err) {
    console.error("Failed to send email OTP:", err);

    throw new Error("Unable to send verification code. Please try again.", {
      cause: err,
    });
  }
};

export const createAccount = async ({
  fullName,
  email,
}: CreateAccountProps) => {
  const normalizedEmail = normalizeEmail(email);

  const existingUser = await getUserByEmail(normalizedEmail);

  if (existingUser) {
    return {
      success: false,
      error:
        "An account with this email already exists. Please log in instead.",
    };
  }

  const accountId = await sendEmailOTP({ email: normalizedEmail });

  const { tablesDB } = await createAdminClient();

  await tablesDB.createRow(
    appwriteConfig.databaseId,
    appwriteConfig.usersTableId,
    ID.unique(),
    {
      fullName,
      email: normalizedEmail,
      avatar: avatarPlaceholderUrl,
      accountId,
    },
  );

  return { success: true, accountId };
};

export const login = async ({ email }: LoginProps) => {
  const normalizedEmail = normalizeEmail(email);

  const existingUser = await getUserByEmail(normalizedEmail);

  if (!existingUser) {
    return {
      success: false,
      error: "No account found with this email. Please create an account.",
    };
  }

  await sendEmailOTP({
    email: normalizedEmail,
    accountId: existingUser.accountId,
  });

  return {
    success: true,
    accountId: existingUser.accountId,
  };
};
