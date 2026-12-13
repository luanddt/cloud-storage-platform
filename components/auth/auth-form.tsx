"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { createAccount, login } from "@/lib/actions/user.actions";
import { AuthFormProps, AuthMode } from "@/types";

const authFormSchema = (formMode: AuthMode) => {
  return z.object({
    fullName:
      formMode === "create-account"
        ? z
            .string()
            .min(1, "Full name must be at least 1 characters.")
            .max(255, "Full name must be at most 255 characters.")
        : z.string().optional(),
    email: z.email("Please enter a valid email address."),
  });
};

const AuthForm = ({ mode }: AuthFormProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [accountId, setAccountId] = useState(null);

  const formSchema = authFormSchema(mode);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      setIsLoading(true);
      setError("");

      const user =
        mode === "create-account"
          ? await createAccount({
              fullName: data.fullName || "",
              email: data.email,
            })
          : await login({ email: data.email });

      setAccountId(user.accountId);
    } catch {
      setError(
        mode === "create-account"
          ? "Failed to create account. Please try again."
          : "Failed to login. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="w-full max-w-107.5" onSubmit={form.handleSubmit(onSubmit)}>
      <FieldSet>
        <div className="flex flex-col gap-2 max-lg:text-center">
          <FieldLegend>
            {mode === "login" ? "Login" : "Create Account"}
          </FieldLegend>

          <FieldDescription className="body-1">
            Securely store, manage, and share your files anytime, anywhere.
          </FieldDescription>
        </div>

        <FieldGroup>
          {mode === "create-account" && (
            <Controller
              name="fullName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <div className="rounded-12 shadow-field flex flex-col gap-1.5 p-4">
                    <FieldLabel htmlFor={field.name}>Full name</FieldLabel>

                    <Input
                      {...field}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      required
                    />
                  </div>

                  <FieldDescription className="body-2">
                    Your name will be displayed across your account.
                  </FieldDescription>

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          )}

          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <div className="rounded-12 shadow-field flex flex-col gap-1.5 p-4">
                  <FieldLabel htmlFor={field.name}>Email</FieldLabel>

                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter your email"
                    autoComplete="email"
                    required
                  />
                </div>

                <FieldDescription className="body-2">
                  Your email will be used to log in to your account.
                </FieldDescription>

                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </FieldGroup>

        <Button type="submit" disabled={isLoading}>
          {isLoading && <Spinner />}

          <p className="button">
            {mode === "login" ? "Login" : "Create Account"}
          </p>
        </Button>

        {error && (
          <p className="caption text-destructive text-center">*{error}</p>
        )}

        <div className="flex-center gap-1">
          <p className="body-2">
            {mode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}
          </p>

          <Link
            href={mode === "login" ? "/create-account" : "/login"}
            className="body-2 text-primary hover:text-primary/80 hover:underline"
          >
            {mode === "login" ? "Create Account" : "Login"}
          </Link>
        </div>
      </FieldSet>
    </form>
  );
};

export default AuthForm;
