import { ClerkAuthForm } from "@/components/auth/ClerkAuthForm";

export const metadata = {
  title: "Sign up · ContextCraft",
};

export default function SignUpPage() {
  return <ClerkAuthForm mode="sign-up" />;
}
