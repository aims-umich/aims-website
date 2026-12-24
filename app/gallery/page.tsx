import FullGallery from "@/components/gallery/FullGallery";
import { getGallery } from "@/components/gallery/load";
import { Page } from "@/components/ui/primitives";

export default function GalleryPage() {
  // Not awaited: the head is sent at once, and the photos follow in the same response.
  return (
    <Page>
      <FullGallery photos={getGallery()} />
    </Page>
  );
}
