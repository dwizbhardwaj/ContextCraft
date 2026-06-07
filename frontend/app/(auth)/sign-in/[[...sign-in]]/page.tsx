import { ClerkAuthForm } from "@/components/auth/ClerkAuthForm";

export const metadata = {
  title: "Sign in · ContextCraft",
};

export default function SignInPage() {
  return <ClerkAuthForm mode="sign-in" />;
}
