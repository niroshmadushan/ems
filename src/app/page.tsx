"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2, Shield } from "lucide-react";

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    console.log("HomePage Status:", status);
    console.log("HomePage Session:", session);

    if (status === "unauthenticated") {
      console.log("Redirecting to Sign-in...");
      router.push("/auth/signin");
    } else if (status === "authenticated") {
      if (session?.user?.role) {
        const portalPath = `/${session.user.role.toLowerCase().replace("_", "-")}`;
        console.log("Redirecting to Portal:", portalPath);
        window.location.href = portalPath;
      } else {
        console.warn("User authenticated but ROLE MISSING in session!");
      }
    }
  }, [status, session, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#121212]">
      <div className="text-center space-y-6 animate-pulse">
        <div className="w-20 h-20 bg-blue-600 rounded-[28px] flex items-center justify-center mx-auto transition-all">
          <Shield className="w-10 h-10 text-white" />
        </div>
        <div className="space-y-2">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600 mx-auto" />
          <p className="text-slate-500 dark:text-gray-500 font-black uppercase tracking-[0.2em] text-[10px]">
            Authenticating Session
          </p>
        </div>
      </div>
    </div>
  );
}
