import React, { useState } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { AppShellLayout } from '@/layouts/AppShellLayout';
import { TicketStatusBadge, PriorityBadge, Button } from '@/components/ui';
import { Organization } from '@/types';
import {
  TicketTasksPanel,
  TicketTimelinePanel,
  TicketCommentsPanel,
  TicketDetailsSidebar,
  TicketStatusModal,
  TicketTaskModal,
  TicketTaskItem,
  TicketEventItem,
  TicketCommentItem,
} from './components';

interface TicketDetail {
  id: string;
  ticket_number: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  channel: string;
  service_type: string;
  vehicle_plate_number?: string;
  vehicle_owner_name?: string;
  sla_target_at?: string;
  resolved_at?: string;
  resolution_notes?: string;
  is_overdue: boolean;
  created_at: string;
  complainant?: {
    name: string;
    phone: string;
    nik?: string;
    address?: string;
  };
  category?: {
    id: string;
    name: string;
  };
  office?: {
    id: string;
    name: string;
  };
  creator?: {
    id: string;
    name: string;
    email: string;
  };
  tasks: TicketTaskItem[];
  events: TicketEventItem[];
  comments: TicketCommentItem[];
}

interface ShowProps {
  ticket: TicketDetail;
  organizations: Organization[];
}

export default function Show({ ticket, organizations }: ShowProps) {
  // Modal Transisi State
  const [transitionModalOpen, setTransitionModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState<string>('');
  const [transitionNotes, setTransitionNotes] = useState<string>('');
  const [resolutionNotes, setResolutionNotes] = useState<string>('');
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Modal Buat Sub-Task
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskOrgId, setTaskOrgId] = useState(organizations[0]?.id || '');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskInstructions, setTaskInstructions] = useState('');

  // Form Komentar
  const {
    data: commentData,
    setData: setCommentData,
    post: postComment,
    processing: commentProcessing,
    reset: resetComment,
  } = useForm({
    type: 'internal' as 'internal' | 'customer',
    body: '',
  });

  const handleOpenTransition = (status: string) => {
    setTargetStatus(status);
    setTransitionNotes('');
    setResolutionNotes('');
    setTransitionModalOpen(true);
  };

  const handleExecuteTransition = () => {
    setIsTransitioning(true);
    router.post(
      `/tickets/${ticket.id}/transition`,
      {
        target_status: targetStatus,
        notes: transitionNotes,
        resolution_notes: resolutionNotes,
      },
      {
        onFinish: () => {
          setIsTransitioning(false);
          setTransitionModalOpen(false);
        },
      }
    );
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    router.post(
      `/tickets/${ticket.id}/tasks`,
      {
        organization_id: taskOrgId,
        title: taskTitle,
        instructions: taskInstructions,
      },
      {
        onSuccess: () => {
          setTaskModalOpen(false);
          setTaskTitle('');
          setTaskInstructions('');
        },
      }
    );
  };

  const handleUpdateTaskStatus = (taskId: string, newStatus: string) => {
    router.patch(`/tickets/${ticket.id}/tasks/${taskId}/status`, {
      status: newStatus,
    });
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    postComment(`/tickets/${ticket.id}/comments`, {
      onSuccess: () => resetComment('body'),
    });
  };

  const currentStatus = (ticket.status || '').toUpperCase();

  return (
    <AppShellLayout title={`Tiket #${ticket.ticket_number}`}>
      <Head title={`Tiket #${ticket.ticket_number} - SAPA Samsat Jawa Timur`} />

      <div className="space-y-6">
        {/* TOP BAR / ACTION BUTTONS */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Link
            href="/tickets"
            className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-500 hover:text-blue-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Tiket</span>
          </Link>

          {/* Workflow Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {(currentStatus === 'OPEN' || currentStatus === 'ASSIGNED' || currentStatus === 'REOPENED') && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleOpenTransition('IN_PROGRESS')}
                >
                  Mulai Penanganan (Proses)
                </Button>
                {currentStatus === 'OPEN' && (
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => handleOpenTransition('RESOLVED')}
                  >
                    Selesaikan Langsung
                  </Button>
                )}
              </>
            )}

            {currentStatus === 'IN_PROGRESS' && (
              <>
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => handleOpenTransition('RESOLVED')}
                >
                  Ajukan Solusi (Resolved)
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleOpenTransition('PENDING')}
                >
                  Tunda (Pending Berkas)
                </Button>
              </>
            )}

            {currentStatus === 'PENDING' && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleOpenTransition('IN_PROGRESS')}
              >
                Lanjutkan Penanganan
              </Button>
            )}

            {currentStatus === 'RESOLVED' && (
              <>
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => handleOpenTransition('CLOSED')}
                >
                  Verifikasi &amp; Tutup Resmi (Closed)
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleOpenTransition('IN_PROGRESS')}
                >
                  Kembalikan ke Proses
                </Button>
              </>
            )}

            {currentStatus === 'CLOSED' && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleOpenTransition('REOPENED')}
              >
                Buka Kembali (Reopen)
              </Button>
            )}
          </div>
        </div>

        {/* TIKET BANNER */}
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-zinc-100">
            <div>
              <div className="flex items-center gap-3 mb-1.5">
                <span className="font-mono text-xl sm:text-2xl font-black text-blue-900">
                  #{ticket.ticket_number}
                </span>
                <TicketStatusBadge status={ticket.status} />
                <PriorityBadge priority={ticket.priority} />
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-zinc-900 leading-snug">
                {ticket.title}
              </h1>
            </div>

            <div className="flex items-center gap-3 text-xs text-zinc-500">
              <div>
                <span className="block font-medium">Dibuat:</span>
                <span className="font-semibold text-zinc-800">{ticket.created_at}</span>
              </div>
              <div className="border-l border-zinc-200 pl-3">
                <span className="block font-medium">Batas Target SLA:</span>
                <span
                  className={`font-semibold ${
                    ticket.is_overdue ? 'text-red-600 font-bold' : 'text-zinc-800'
                  }`}
                >
                  {ticket.sla_target_at
                    ? new Date(ticket.sla_target_at).toLocaleString('id-ID', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })
                    : 'Tidak Ditentukan'}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 text-xs sm:text-sm text-zinc-700 leading-relaxed whitespace-pre-wrap">
            {ticket.description}
          </div>

          {ticket.resolution_notes && (
            <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200">
              <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-1">
                Catatan Penyelesaian Aduan:
              </h4>
              <p className="text-xs text-emerald-800">{ticket.resolution_notes}</p>
            </div>
          )}
        </div>

        {/* 2-COLUMN WORKSPACE: LEFT (TASKS + TIMELINE + COMMENTS) & RIGHT (DETAILS) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* SISI KIRI (2 Kolom): Sub-tasks Tripartit & Timeline Penanganan */}
          <div className="lg:col-span-2 space-y-6">
            {/* 1. Panel Koordinasi Multi-Instansi (Sub-tasks) */}
            <TicketTasksPanel
              tasks={ticket.tasks}
              onOpenCreateTask={() => setTaskModalOpen(true)}
              onUpdateStatus={handleUpdateTaskStatus}
            />

            {/* 2. Timeline Riwayat Penanganan */}
            <TicketTimelinePanel events={ticket.events} />

            {/* 3. Komentar & Catatan Internal */}
            <TicketCommentsPanel
              comments={ticket.comments}
              commentData={commentData}
              setCommentData={setCommentData}
              commentProcessing={commentProcessing}
              onSubmitComment={handleCommentSubmit}
            />
          </div>

          {/* SISI KANAN (1 Kolom): Rincian Warga, Kendaraan, dan Instansi */}
          <TicketDetailsSidebar
            complainant={ticket.complainant}
            vehicle_plate_number={ticket.vehicle_plate_number}
            vehicle_owner_name={ticket.vehicle_owner_name}
            service_type={ticket.service_type}
            office_name={ticket.office?.name}
            channel={ticket.channel}
            creator_name={ticket.creator?.name}
          />
        </div>
      </div>

      {/* MODAL TRANSISI STATUS TIKET */}
      <TicketStatusModal
        isOpen={transitionModalOpen}
        targetStatus={targetStatus}
        transitionNotes={transitionNotes}
        setTransitionNotes={setTransitionNotes}
        resolutionNotes={resolutionNotes}
        setResolutionNotes={setResolutionNotes}
        isTransitioning={isTransitioning}
        onClose={() => setTransitionModalOpen(false)}
        onExecute={handleExecuteTransition}
      />

      {/* MODAL TAMBAH SUB-TASK */}
      <TicketTaskModal
        isOpen={taskModalOpen}
        organizations={organizations}
        taskOrgId={taskOrgId}
        setTaskOrgId={setTaskOrgId}
        taskTitle={taskTitle}
        setTaskTitle={setTaskTitle}
        taskInstructions={taskInstructions}
        setTaskInstructions={setTaskInstructions}
        onClose={() => setTaskModalOpen(false)}
        onSubmit={handleCreateTask}
      />
    </AppShellLayout>
  );
}
