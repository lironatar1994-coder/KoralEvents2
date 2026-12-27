import { Spark } from "@/components/Brand";
export default function Loading() {
  return (
    <div className="public-site">
      <main id="main" className="k-loading" role="status">
        <Spark className="k-loading-spark" />
        <p>עוד רגע, נפגשות…</p>
      </main>
    </div>
  );
}
