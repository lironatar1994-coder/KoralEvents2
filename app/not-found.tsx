import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { Header, Footer } from "@/components/Public";
import { NightScene } from "@/components/NightScene";
export default function NotFound() {
  return (
    <div className="public-site">
      <Header />
      <NightScene
        title="הרגע הזה לא נמצא."
        text="אולי הקישור השתנה, או שהאירוע כבר עבר."
      >
        <Link className="k-btn k-btn-rose" href="/#events">
          לאירוע הבא <ArrowUpLeft size={18} />
        </Link>
      </NightScene>
      <Footer />
    </div>
  );
}
