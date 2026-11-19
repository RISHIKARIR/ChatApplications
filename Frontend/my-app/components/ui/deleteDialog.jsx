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
      <AlertDialogContent
        size="sm"
        className="border border-white/10 bg-[#1f1f1f] text-white"
      >
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/20 text-destructive">
            {icon}
          </AlertDialogMedia>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-white/50">
            {message}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="bg-white/5 text-white hover:bg-white/10">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={handlesubmit}>
            {confirmMessage || "Confirm"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
