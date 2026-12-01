import React from 'react';
import { MessageSquare, Send } from 'lucide-react';

export interface TicketCommentItem {
  id: string;
  type: 'internal' | 'customer';
  body: string;
  author_name: string;
  created_at: string;
}

interface TicketCommentsPanelProps {
  comments: TicketCommentItem[];
  commentData: { type: 'internal' | 'customer'; body: string };
  setCommentData: (field: 'type' | 'body', value: any) => void;
  commentProcessing: boolean;
  onSubmitComment: (e: React.FormEvent) => void;
}

export function TicketCommentsPanel({
  comments,
  commentData,
  setCommentData,
  commentProcessing,
  onSubmitComment,
}: TicketCommentsPanelProps) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-xs space-y-4">
      <div className="flex items-center gap-2 pb-3 border-b border-zinc-100">
        <MessageSquare className="w-5 h-5 text-blue-700" />
        <h3 className="text-base font-bold text-zinc-900">Catatan & Komunikasi</h3>
      </div>

      <div className="space-y-3">
        {comments.length === 0 ? (
          <p className="text-xs text-zinc-400 py-2">Belum ada catatan penanganan pada tiket ini.</p>
        ) : (
          comments.map((com) => (
            <div
              key={com.id}
              className={`p-3.5 rounded-xl border text-xs ${
                com.type === 'internal'
                  ? 'bg-amber-50/50 border-amber-200'
                  : 'bg-zinc-50 border-zinc-200'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-zinc-900">{com.author_name}</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      com.type === 'internal'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-blue-100 text-blue-900'
                    }`}
                  >
                    {com.type === 'internal' ? 'Internal Tim' : 'Warga / Publik'}
                  </span>
                </div>
                <span className="text-[10px] text-zinc-400">{com.created_at}</span>
              </div>
              <p className="text-zinc-700 leading-relaxed">{com.body}</p>
            </div>
          ))
        )}
      </div>

      {/* Form Tambah Catatan */}
      <form onSubmit={onSubmitComment} className="pt-3 border-t border-zinc-100 space-y-3">
        <div className="flex items-center gap-4 text-xs">
          <label className="flex items-center gap-1.5 cursor-pointer font-medium text-zinc-700">
            <input
              type="radio"
              name="comment_type"
              checked={commentData.type === 'internal'}
              onChange={() => setCommentData('type', 'internal')}
              className="text-blue-600 focus:ring-blue-500"
            />
            <span>Catatan Internal Petugas</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer font-medium text-zinc-700">
            <input
              type="radio"
              name="comment_type"
              checked={commentData.type === 'customer'}
              onChange={() => setCommentData('type', 'customer')}
              className="text-blue-600 focus:ring-blue-500"
            />
            <span>Balasan ke Warga</span>
          </label>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            required
            value={commentData.body}
            onChange={(e) => setCommentData('body', e.target.value)}
            placeholder="Tuliskan catatan tindak lanjut..."
            className="flex-1 py-2 px-3 text-xs rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            type="submit"
            disabled={commentProcessing}
            className="py-2 px-4 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Kirim</span>
          </button>
        </div>
      </form>
    </div>
  );
}
