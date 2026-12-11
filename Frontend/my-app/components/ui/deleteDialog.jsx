import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function AlertDialogDestructive({
  open,
  setOpen,
  onconfirm,
  title,
  message,
  icon,
  confirmMessage,
}) {
  const handlesubmit = async (e) => {
    e?.preventDefault?.();
    try {
      if (onconfirm) {
        await onconfirm();
      }
    } catch (err) {
      console.error("Confirmation error:", err);
    } finally {
      setOpen(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogMedia className="border border-border bg-secondary text-foreground">
            {icon}
          </AlertDialogMedia>
          <AlertDialogTitle className="font-mono text-[11px] uppercase tracking-[0.14em]">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription>{message}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            className="border border-foreground bg-foreground text-background hover:bg-foreground/90"
            onClick={handlesubmit}
          >
            {confirmMessage || "Confirm"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
