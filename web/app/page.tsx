"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/auth-store";

export default function Home() {
  const router = useRouter();
  const { user, token, authFromStorage } = useAuthStore();

  useEffect(() => {
    authFromStorage();
  }, []); // Empty array - run only once on mount

  useEffect(() => {
    if (user || token) {
      router.push("/dashboard");
    } else {
      router.push("/login");
    }
  }, [user, token, router]);

  return null;
}
