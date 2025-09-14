"use client";

import { useUser, useClerk } from "@clerk/nextjs";
import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Skeleton } from "@heroui/skeleton";

export default function DashboardPage() {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();

  if (!isLoaded) {
    return (
      <Card radius="lg" shadow="lg" className="max-w-md  mx-auto mt-10 p-6">
        <div className="mb-4">
          <Skeleton className="flex rounded-full w-22 h-22" />
        </div>
        <div className="w-full flex flex-col gap-2">
          <Skeleton className="h-5 w-3/5 rounded-lg" />
          <Skeleton className="h-4 w-4/5 rounded-lg" />
          <Skeleton className="h-4 w-2/5 rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      </Card>
    );
  }

  if (!user) {
    return (
      <Card radius="lg" shadow="lg" className="max-w-md mx-auto mt-10">
        <p>You are not signed in</p>
        <a
          href="/sign-in"
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Go to Sign In
        </a>
      </Card>
    );
  }

  return (
    <Card radius="lg" shadow="lg" className="max-w-md mx-auto mt-10">
      <CardHeader>Welcome, {user.firstName || "User"} 👋</CardHeader>

      <CardBody>
        {user.imageUrl && (
          <div>
            <img
              src={user.imageUrl}
              alt="Profile"
              className="w-24 h-24 rounded-full border"
            />
          </div>
        )}

        <div className="p-4 rounded-lg">
          <p>
            <strong>ID:</strong> {user.id}
          </p>
          <p>
            <strong>Email:</strong>{" "}
            {user.primaryEmailAddress?.emailAddress || "No email"}
          </p>
          <p>
            <strong>Created At:</strong>{" "}
            {user.createdAt
              ? new Date(user.createdAt).toLocaleString()
              : "Unknown"}
          </p>
        </div>

        <Button variant="shadow" onClick={() => signOut()}>
          Sign Out
        </Button>
      </CardBody>
    </Card>
  );
}
