import { LoadingOverlayView } from "@/components/layout/LoadingOverlayView";

export default function GlobalLoading() {
  return <LoadingOverlayView visible={true} label="載入作品與空間中..." />;
}
