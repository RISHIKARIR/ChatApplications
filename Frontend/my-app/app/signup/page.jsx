import AuthTerminal from "@/components/auth/AuthTerminal";

export const metadata = {
  title: "Create account · Pixel Chat",
  description: "Create your Pixel Chat account",
};

export default function SignupPage() {
  return <AuthTerminal initialMode="signup" />;
}
