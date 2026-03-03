import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { RotateCcw } from 'lucide-react';

interface RelapseConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}

export default function RelapseConfirmModal({
  open,
  onClose,
  onConfirm,
  isPending,
}: RelapseConfirmModalProps) {
  return (
    <AlertDialog open={open} onOpenChange={(v) => !v && onClose()}>
      <AlertDialogContent className="max-w-md rounded-2xl border-border/50 bg-card">
        <AlertDialogHeader>
          <div className="flex justify-center mb-3">
            <div className="w-14 h-14 rounded-full bg-destructive/15 flex items-center justify-center">
              <RotateCcw className="w-7 h-7 text-destructive" />
            </div>
          </div>
          <AlertDialogTitle className="text-center text-xl font-bold text-foreground">
            Log a Relapse?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center text-muted-foreground leading-relaxed">
            This will <strong className="text-foreground">reset your current streak to 0</strong> and
            record today as a relapse. Remember — every setback is a chance to come back stronger.
            <br />
            <br />
            <span className="text-sm italic text-muted-foreground/80">
              "Fall seven times, stand up eight." — Japanese Proverb
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-row gap-2 mt-2">
          <AlertDialogCancel
            className="flex-1 rounded-xl h-11 font-semibold"
            onClick={onClose}
            disabled={isPending}
          >
            Cancel — Keep Going
          </AlertDialogCancel>
          <AlertDialogAction
            className="flex-1 rounded-xl h-11 font-semibold bg-destructive/90 hover:bg-destructive text-destructive-foreground"
            onClick={onConfirm}
            disabled={isPending}
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin w-4 h-4 border-2 border-destructive-foreground border-t-transparent rounded-full" />
                Logging...
              </span>
            ) : (
              'Yes, Log Relapse'
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
