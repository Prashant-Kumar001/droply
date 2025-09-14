"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signinSchema, SigninInput } from "@/schema/auth.schema";
import { Card } from "@heroui/card";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { Alert } from "@heroui/alert";
import { useState } from "react";
import { useSignIn } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { EyeSlashFilledIcon, EyeFilledIcon } from "@/components/icons";
import z from "zod";

export default function SigninPage() {
  const { isLoaded, signIn, setActive } = useSignIn();
  const router = useRouter();

  const [authError, setAuthError] = useState<string | null>("");
  const [loading, setLoading] = useState(false);

  const [isVisible, setIsVisible] = useState(false);
  const toggleVisibility = () => setIsVisible(!isVisible);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SigninInput>({
    resolver: zodResolver(signinSchema),
  });

  const onSubmit = async (data: z.infer<typeof signinSchema>) => {
    if (!isLoaded) return;

    setLoading(true);
    setAuthError(null);

    try {
      const result = await signIn.create({
        identifier: data.email,
        password: data.password,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        router.push("/dashboard");
      } else {
        console.error("Sign-in incomplete:", result);
        setAuthError("Sign-in could not be completed. Please try again.");
      }
    } catch (error: any) {
      console.error("Sign-in error:", error);
      setAuthError(
        error.errors?.[0]?.message ||
          "An error occurred during sign-in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card radius="lg" shadow="sm" className="max-w-md mx-auto mt-10 p-6">
      {authError && (
        <Alert
          color="danger"
          variant="faded"
          hideIcon
          isClosable
          title={authError}
          className="mb-4"
        />
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <Input
            {...register("email")}
            label="email"
            type="email"
            isClearable
            isInvalid={!!errors.email}
            errorMessage={errors.email?.message}
          />
        </div>

        <div>
          <Input
            isDisabled={isSubmitting || loading}
            {...register("password")}
            aria-label="toggle password visibility"
            label="password"
            type={isVisible ? "text" : "password"}
            isInvalid={!!errors.password}
            errorMessage={errors.password?.message}
            endContent={
              <button
                aria-label="toggle password visibility"
                className="focus:outline-solid outline-transparent"
                type="button"
                onClick={toggleVisibility}
              >
                {isVisible ? (
                  <EyeSlashFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                ) : (
                  <EyeFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                )}
              </button>
            }
          />
        </div>

        <div id="clerk-captcha" className="">
          
        </div>

        <Button
          isLoading={isSubmitting || loading}
          isDisabled={isSubmitting || loading}
          color="default"
          size="lg"
          type="submit"
          className="w-full"
          variant="bordered"
        >
          {isSubmitting || loading ? "Signing up..." : "Sign Up"}
        </Button>
      </form>

      <p className="text-center text-sm text-gray-600 mt-6">
        Already have an account?{" "}
        <a href="/sign-up" className=" font-medium hover:underline">
          Sign in
        </a>
      </p>
    </Card>
  );
}
