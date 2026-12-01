export interface User {
  id: string;
  name: string;
  email: string;
  login_id: string;
  phone?: string;
  status: 'active' | 'inactive' | 'suspended';
  avatar_url?: string;
  roles: string[];
  permissions: string[];
}

export interface Organization {
  id: string;
  code: 'POLRI' | 'BAPENDA' | 'JASA_RAHARJA';
  name: string;
  short_name: string;
  color_hex?: string;
}

export interface Office {
  id: string;
  code: string;
  name: string;
  city?: string;
}

export interface Position {
  id: string;
  name: string;
  level: string;
}

export interface Assignment {
  id: string;
  user_id: string;
  office_id: string;
  organization_id: string;
  position_id: string;
  is_primary: boolean;
  status: 'active' | 'inactive';
  office?: Office;
  organization?: Organization;
  position?: Position;
}

export interface Complainant {
  id: string;
  nik?: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
}

export interface Category {
  id: string;
  code: string;
  name: string;
  default_priority?: 'low' | 'medium' | 'high' | 'urgent';
}

export interface TicketTask {
  id: string;
  title: string;
  instructions?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked' | 'cancelled';
  due_at?: string;
  organization?: Organization;
  assignee?: { id: string; name: string };
  created_at: string;
}

export interface TicketEvent {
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

export interface TicketComment {
  id: string;
  type: 'internal' | 'customer';
  body: string;
  author_name: string;
  created_at: string;
}

export interface Ticket {
  id: string;
  ticket_number: string;
  title: string;
  description: string;
  status: 'submitted' | 'verified' | 'assigned' | 'in_progress' | 'pending_customer' | 'resolved' | 'closed' | 'rejected' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  channel: 'counter' | 'call_center' | 'sp4n_lapor' | 'portal_web' | 'mobile_app' | 'whatsapp';
  service_type: 'stnk' | 'pkb' | 'swdkllj' | 'umum';
  vehicle_plate_number?: string;
  vehicle_owner_name?: string;
  sla_target_at?: string;
  resolved_at?: string;
  resolution_notes?: string;
  is_overdue?: boolean;
  created_at: string;
  complainant?: Complainant;
  category?: Category;
  office?: Office;
  creator?: { id: string; name: string; email: string };
  tasks?: TicketTask[];
  events?: TicketEvent[];
  comments?: TicketComment[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  duration?: number;
}

export interface PageProps {
  auth?: {
    user: User | null;
  };
  active_assignment?: Assignment | null;
  available_assignments?: Assignment[];
  flash?: {
    toast?: {
      type: 'success' | 'error' | 'warning' | 'info';
      title?: string;
      message: string;
    } | null;
  };
  integration_statuses?: Record<string, { status: string; label: string }>;
  [key: string]: unknown;
}
