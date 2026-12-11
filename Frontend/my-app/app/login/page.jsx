import AuthTerminal from "@/components/auth/AuthTerminal";

export const metadata = {
  title: "Login · Pixel Chat",
  description: "Sign in to your Pixel Chat workspace",
};

export default function LoginPage() {
  return <AuthTerminal initialMode="login" />;
}
