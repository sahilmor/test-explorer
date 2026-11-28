import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import MessageDetailModal from "@/components/admin/MessageDetailModal";
import { revalidatePath } from "next/cache";
import { formatDate } from '@/lib/dates'

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const supabase = await createClient();
  const params = await searchParams;

  // Fetch all messages
  const { data: messages } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  // Action to mark as read
  async function markAsRead(id: string) {
    "use server";
    const supabase = await createClient();
    
    // Updates status to 'read' to satisfy the database check constraint
    await supabase.from("contact_messages").update({ status: "read" }).eq("id", id);
    
    // Refreshes the page data immediately
    revalidatePath("/dashboard/admin/messages");
  }

  const selectedMessage = params.id 
    ? messages?.find((m) => m.id === params.id) 
    : null;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-ink tracking-tight">Inbox</h1>
          <p className="text-ink-2 font-medium">Messages sent from the contact page.</p>
        </div>
      </div>

      <div className="bg-surface rounded-lg border border-line shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-2 border-b border-line">
                <th className="p-5 text-xs font-bold text-ink-3 uppercase tracking-widest">Sender</th>
                <th className="p-5 text-xs font-bold text-ink-3 uppercase tracking-widest">Message</th>
                <th className="p-5 text-xs font-bold text-ink-3 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {messages?.map((msg) => (
                <tr 
                  key={msg.id} 
                  className={`hover:bg-surface-2  ${msg.status === 'unread' ? 'bg-brand-soft' : 'opacity-60'}`}
                >
                  <td className="p-5">
                    <div className="font-bold text-ink">
                      {msg.name} 
                      {msg.status === 'unread' && <span className="ml-2 w-2 h-2 inline-block bg-brand rounded-full " />}
                    </div>
                    <div className="text-xs text-ink-2">{msg.email}</div>
                  </td>
                  <td className="p-5 max-w-xs">
                    <p className={`text-sm truncate ${msg.status === 'unread' ? 'text-ink font-medium' : 'text-ink-2'}`}>
                      {msg.message}
                    </p>
                    <p className="text-[10px] text-ink-3 mt-1 uppercase font-bold">
                      {formatDate(msg.created_at)}
                    </p>
                  </td>
                  <td className="p-5 text-right">
                    <Link 
                      href={`/dashboard/admin/messages?id=${msg.id}`}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-bold  ${
                        msg.status === 'unread' 
                        ? 'bg-brand text-brand-ink hover:bg-brand-strong shadow-md' 
                        : 'bg-surface-2 text-ink-2 hover:bg-line'
                      }`}
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* The Individual Message Dialog/Modal */}
      {selectedMessage && (
        <MessageDetailModal 
          message={selectedMessage} 
          markAsReadAction={markAsRead} 
        />
      )}
    </div>
  );
}