import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";

export default function AdminLoginPage() {
  return (
    <Suspense>
      <LoginForm
        badge="Protected Admin Portal"
        heading="Studio Control Sign In"
        subheading="Sign in with your administrator or authorized staff credentials."
      />
    </Suspense>
  );
}
