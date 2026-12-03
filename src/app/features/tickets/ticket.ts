export type TicketStatus = 'new' | 'progress' | 'done';
export type TicketPriority = 'low' | 'medium' | 'high';

export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignee?: string;
}

export const STATUS_DESC: Record<TicketStatus, string> = {
  new: "To do",
  progress: "In implementation",
  done: "In acceptance"
};

export const TEAM: string[] = [
  'Marta Kowalska',
  'Tomasz Nowak',
  'Anna Wiśniewska',
  'Piotr Zieliński',
  'Jan Jankowski',
]
