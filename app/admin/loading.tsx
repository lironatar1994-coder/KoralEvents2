import { Spark } from "@/components/Brand";
/* Light, like the pages around it, so moving between them never flashes dark. */
export default function AdminLoading() {
  return (
    <main id="main" className="admin-loading" role="status">
      <Spark />
      <span>רגע…</span>
    </main>
  );
}
