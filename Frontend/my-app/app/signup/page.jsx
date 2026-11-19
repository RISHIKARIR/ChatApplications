import AuthTerminal from "@/components/auth/AuthTerminal";

export const metadata = {
  title: "New Game+ // Create Player Account",
  description: "Spawn your player hero on Pixel Chat",
};

export default function SignupPage() {
  return <AuthTerminal initialMode="signup" />;
}
