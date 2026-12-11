import { redirect } from "next/navigation";

export default function Home() {
  redirect("/login");

  return (
    <div className="flex flex-1 items-center justify-center bg-background text-foreground">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        Redirecting
      </p>
    </div>
  );
}
