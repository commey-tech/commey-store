import type { Metadata } from "next";
import { Card, PageHead } from "@/components/admin/ui";
import { toggleMessage } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/auth";
import { all } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Messages" };
type Message = { id: number; name: string; email: string; order_number: string; body: string; handled: number; created_at: string };
export default async function Messages() {
  await requireAdmin();
  const messages = all<Message>("SELECT * FROM messages ORDER BY handled, created_at DESC LIMIT 200");
  const subscribers = all<{ email: string }>("SELECT email FROM subscribers ORDER BY created_at DESC");
  return (
    <>
      <PageHead title="Messages" />
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          {messages.map((m) => (
            <Card key={m.id} className={m.handled ? "opacity-60" : ""}>
              <div className="flex flex-wrap justify-between gap-2"><p><span className="font-semibold">{m.name}</span> <a className="underline underline-offset-4" href={`mailto:${m.email}`}>{m.email}</a></p><p className="text-sm text-ash">{formatDate(m.created_at)}</p></div>
              {m.order_number && <p className="text-sm">Order {m.order_number}</p>}
              <p className="my-3 whitespace-pre-line break-words">{m.body}</p>
              <form action={toggleMessage}><input type="hidden" name="id" value={m.id} /><button className="text-sm underline underline-offset-4">{m.handled ? "Mark as open" : "Mark as handled"}</button></form>
            </Card>
          ))}
          {!messages.length && <Card><p className="text-ash">Messages from the contact page will arrive here.</p></Card>}
        </div>
        <Card title={`Newsletter (${subscribers.length})`}>
          {subscribers.length ? <textarea readOnly rows={10} aria-label="Subscriber emails" className="field text-sm!" value={subscribers.map((s) => s.email).join("\n")} /> : <p className="text-ash">No subscribers yet.</p>}
        </Card>
      </div>
    </>
  );
}
