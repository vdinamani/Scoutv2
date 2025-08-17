"use client";

import { Button } from "@/components/shared/button";
import { useAuth } from "@/lib/auth";
import Image from "next/image";

export default function LoginPage() {
  const { user, loading, login, logout } = useAuth();

  const handleLogin = async () => {
    try {
      await login("mock_google_token_for_testing");
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  // Show loading while checking auth state
  if (loading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center">
        <div>Loading...</div>
      </main>
    );
  }

  // If logged in, show a simple message with manual navigation
  if (user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">You're logged in!</h1>
          <p>Welcome, {user.name}!</p>
          
          <div className="space-y-2">
            <p className="text-sm text-gray-600">
              Copy and paste this URL into a new tab:
            </p>
            <code className="bg-gray-100 px-2 py-1 rounded text-sm">
              http://localhost:3000/dashboard
            </code>
          </div>
          
          <Button onClick={logout} variant="outline">
            Logout and try again
          </Button>
        </div>
      </main>
    );
  }

  // Normal login page for non-authenticated users
  return (
    <main className="flex min-h-screen flex-col items-center justify-center">
      <Image
        src="/images/whitelogo.png"
        alt="Rebel Scout Logo"
        width={200}
        height={200}
        style={{ width: 'auto', height: 'auto' }}
        className="mb-8"
      />
      
      <Button onClick={handleLogin} className="mt-8">
        Login with Google
      </Button>
    </main>
  );
}