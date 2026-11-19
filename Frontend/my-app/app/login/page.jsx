import AuthTerminal from "@/components/auth/AuthTerminal";

export const metadata = {
  title: "Login // Gateway Protocol V2.4",
  description: "Secure terminal login for Pixel Chat",
};

export default function LoginPage() {
  return <AuthTerminal initialMode="login" />;
}
