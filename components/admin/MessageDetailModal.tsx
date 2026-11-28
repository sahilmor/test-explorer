"use client";

import { useRouter } from "next/navigation";
import { formatDate } from '@/lib/dates'

export default function MessageDetailModal({ message, markAsReadAction }: any) {
  const router = useRouter();

  const close = () => router.push("/dashboard/admin/messages");

  // Check if the message is already read/resolved
  const isResolved = message.status === "read" || message.status === "resolved";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-brand "
        onClick={close}
      />

      {/* Dialog Box */}
      <div className="relative w-full max-w-2xl bg-surface rounded-lg shadow-lg overflow-hidden ">
        <div className="p-8 md:p-12">
          <button 
            onClick={close}
            className="btn btn-ghost btn-sm absolute top-6 right-6"
          >
            Close
          </button>

          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 bg-brand rounded-lg flex items-center justify-center text-brand-ink font-bold text-xl shadow-lg ">
              {message.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-ink leading-none">{message.name}</h2>
              <p className="text-ink-2 font-medium mt-1">{message.email}</p>
            </div>
          </div>

          <div className="mb-8">
            <div className="bg-surface-2 p-4 rounded-lg">
              <p className="text-[10px] text-ink-3 font-bold uppercase tracking-widest mb-1">Received On</p>
              <div className="flex items-center gap-2 text-sm font-bold text-ink-2">
                
                {formatDate(message.created_at, { dateStyle: 'long' })}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[10px] text-ink-3 font-bold uppercase tracking-widest ml-1">Message Detail</p>
            <div className="bg-surface-2 p-6 rounded-lg border border-line text-ink-2 leading-relaxed min-h-[150px] whitespace-pre-wrap">
              {message.message}
            </div>
          </div>

          <div className="mt-10 flex gap-3">
            <button
              disabled={isResolved}
              onClick={async () => {
                await markAsReadAction(message.id);
                close();
              }}
              className={`flex-1 font-bold py-4 rounded-lg flex items-center justify-center gap-2  ${
                isResolved 
                  ? "bg-brand-soft text-brand cursor-not-allowed border border-brand" 
                  : "bg-brand hover:bg-brand-strong text-brand-ink shadow-lg "
              }`}
            >
               
              {isResolved ? "Resolved" : "Mark as Resolved"}
            </button>
            <button 
              onClick={close}
              className="px-8 bg-surface-2 hover:bg-line text-ink-2 font-bold py-4 rounded-lg "
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}