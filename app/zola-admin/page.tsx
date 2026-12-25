export const dynamic = "force-dynamic";

// Keep Clerk and the original MembershipGate mounted. The isolated document contains
// only interface assets. Both data endpoints check the administrator on every request.
export default function ZolaAdminPage() {
  return <iframe title="Zola 會員後台" src="/atelier/index.html"
    style={{ position: "fixed", inset: 0, height: "100%", width: "100%", border: 0, backgroundColor: "#faf6f1", zIndex: 10000 }}
  />;
}
