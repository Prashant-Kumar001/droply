"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signupSchema, SignupInput } from "@/schema/auth.schema";
import { useSignUp } from "@clerk/nextjs";
import { useState } from "react";
import { useRouter } from "next/navigation";
import z from "zod";
import { Card, CardBody, CardFooter, CardHeader } from "@heroui/card";
import { Divider } from "@heroui/divider";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { EyeFilledIcon, EyeSlashFilledIcon } from "@/components/icons";

export default function SignupPage() {
  const { isLoaded, signUp, setActive } = useSignUp();
  const router = useRouter();

  const [pendingVerification, setPendingVerification] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState({
    create: "",
    verify: "",
  });
  const [isVisible, setIsVisible] = useState(false);
  const toggleVisibility = () => setIsVisible((prev) => !prev);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof signupSchema>) => {
    if (!isLoaded || !signUp) return;
    setErrorMessage({ verify: "", create: "" });

    try {
      await signUp.create({
        emailAddress: data.email,
        password: data.password,
      });

      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });

      setPendingVerification(true);
    } catch (err: any) {
      setErrorMessage((prev) => ({
        ...prev,
        create: err.errors?.[0]?.message || "",
      }));
      console.error("Signup error:", err);
    } finally {
    }
  };

  const handleVerify = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = new FormData(e.currentTarget).get("code") as string;

    if (!signUp) return;
    setLoading(true);
    setErrorMessage({ create: "", verify: "" });

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (completeSignUp.status === "complete") {
        await setActive({ session: completeSignUp.createdSessionId });
        alert("Signup successful 🎉");
        router.push("/dashboard");
      } else {
        console.log("Verification response:", completeSignUp);
      }
    } catch (err: any) {
      console.error("Verification error:", err);
      setErrorMessage((prev) => ({
        ...prev,
        verify: err.errors?.[0]?.message || "",
      }));
      alert(err.errors?.[0]?.message || "Invalid code");
    } finally {
      setLoading(false);
    }
  };

  if (!pendingVerification) {
    return (
      <Card radius="lg" shadow="sm" className="max-w-md mx-auto mt-10 p-6">
        {errorMessage.create && (
          <div className="mb-4 bg-red-100 border border-red-200 text-red-700 px-4 py-3 rounded relative">
            <p className="text-red-500 text-sm mt-1">{errorMessage.create}</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <Input
              {...register("email")}
              label="email"
              type="email"
              isInvalid={!!errors.email}
              errorMessage={errors.email?.message}
            />
          </div>

          <div>
            <Input
              {...register("password")}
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

          <div>
            <Input
              {...register("confirmPassword")}
              label="confirm password"
              type={isVisible ? "text" : "password"}
              isInvalid={!!errors.confirmPassword}
              errorMessage={errors.confirmPassword?.message}
            />
          </div>

          <div id="clerk-captcha" className=""></div>

          <Button
            isLoading={isSubmitting}
            isDisabled={isSubmitting}
            color="default"
            size="lg"
            type="submit"
            className="w-full"
            variant="bordered"
          >
            {isSubmitting ? "Signing up..." : "Sign Up"}
          </Button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account?{" "}
          <a href="/sign-in" className=" font-medium hover:underline">
            Sign in
          </a>
        </p>
      </Card>
    );
  }

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader  className="mb-6 text-center text-gray-600">
        We’ve sent a verification code to <br />
      </CardHeader>
      {errorMessage.verify && (
        <p className="text-red-500 text-sm mt-1 mb-4">{errorMessage.verify}</p>
      )}
      <CardBody>
        <form onSubmit={handleVerify} className="space-y-5">
          <Input
            type="text"
            id="code"
            name="code"
            label="Verification code"
          />

          <Button
            isDisabled={loading}
            type="submit"
            color="default"
            size="md"
            isLoading={loading}
            variant="flat"

          >
            {loading ? "Verifying..." : "Verify"}
          </Button>
        </form>
      </CardBody>

      <CardFooter className="mt-6 text-center">
        <p className="text-sm text-gray-500">
          Didn’t get the code?{" "}
          <button
            id="resend-code"
            type="button"
            className=" font-medium hover:underline"
            onClick={() => alert("Resend code logic here")}
          >
            Resend
          </button>
        </p>
      </CardFooter>
    </Card>
  );
}
