"use client";
import { RotateCw } from "lucide-react";
import { Brand } from "@/components/Brand";
import { NightScene } from "@/components/NightScene";
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div className="public-site">
      <header className="k-header">
        <div className="k-wrap k-header-row">
          <Brand />
        </div>
      </header>
      <NightScene
        title="משהו קטן השתבש."
        text="העמוד לא נטען. נסי שוב, זה בדרך כלל עובר."
      >
        <button className="k-btn k-btn-rose" onClick={() => retry()}>
          לנסות שוב <RotateCw size={18} />
        </button>
      </NightScene>
    </div>
  );
}
