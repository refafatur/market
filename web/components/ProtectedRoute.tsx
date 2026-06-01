"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/auth-store";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, token, authFromStorage } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load auth from storage only once on mount
    authFromStorage();
    setIsLoading(false);
  }, []); // Empty dependency array - run only once

  useEffect(() => {
    // Check auth status after loading
    if (!isLoading && !user && !token) {
      router.push("/login");
    }
  }, [isLoading, user, token, router]);

  if (isLoading) {
    return null;
  }

  if (!user && !token) {
    return null;
  }

  return <>{children}</>;
}
