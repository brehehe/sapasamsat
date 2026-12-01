import React from 'react';
import { History } from 'lucide-react';

export interface TicketEventItem {
  id: string;
  event_type: string;
  from_status?: string;
  to_status?: string;
  title: string;
  notes?: string;
  actor_name: string;
  created_at: string;
  time_ago: string;
}

interface TicketTimelinePanelProps {
  events: TicketEventItem[];
}

export function TicketTimelinePanel({ events }: TicketTimelinePanelProps) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-xs space-y-4">
      <div className="flex items-center gap-2 pb-3 border-b border-zinc-100">
        <History className="w-5 h-5 text-blue-700" />
        <h3 className="text-base font-bold text-zinc-900">
          Kronologi dan Jejak Audit Penanganan
        </h3>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-zinc-200">
        {events.map((evt) => (
          <div key={evt.id} className="relative group">
            <div className="absolute -left-6 top-1 w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white shadow-xs" />
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-bold text-zinc-900">{evt.title}</span>
                <span className="text-[11px] text-zinc-400">{evt.created_at} ({evt.time_ago})</span>
              </div>
              <p className="text-xs text-zinc-600 mt-0.5">{evt.notes}</p>
              <div className="text-[11px] font-medium text-blue-800 mt-1">
                Oleh: {evt.actor_name}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
