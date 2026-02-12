import { toast } from 'sonner';

export const showToast = {
  success(message: string): void {
    toast.success(message);
  },
  error(message: string): void {
    toast.error(message);
  },
  warning(message: string): void {
    toast.warning(message);
  },
  info(message: string): void {
    toast.info(message);
  },
  loading(message: string): string | number {
    return toast.loading(message);
  },
  dismiss(id?: string | number): void {
    toast.dismiss(id);
  },
};
