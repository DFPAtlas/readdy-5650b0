// Core domain types for GarageFlow.
// These are shaped to match the intended Supabase schema (see build plan Phase 3/5.0)
// so that swapping the data layer later is a like-for-like mapping, not a redesign.

export type Role = 'owner' | 'manager' | 'staff' | 'customer';

export interface Garage {
  id: string;
  name: string;
  slug: string;
  address?: string;
  phone?: string;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  garageId: string | null; // null for customers with no garage affiliation yet
}

export interface GarageMember {
  id: string;
  garageId: string;
  userId: string;
  role: Exclude<Role, 'customer'>;
  invitedAt: string;
  joinedAt: string | null;
}

export interface Vehicle {
  id: string;
  garageId: string;
  customerId: string;
  registration: string;
  make?: string;
  model?: string;
  engineSize?: string;
  motDueDate?: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  garageId: string;
  name: string;
  email?: string;
  phone?: string;
  createdAt: string;
}

export interface JobStatus {
  value: 'booked' | 'in_progress' | 'awaiting_parts' | 'ready' | 'invoiced';
  label: string;
}

export const JOB_STATUSES: JobStatus['value'][] = [
  'booked',
  'in_progress',
  'awaiting_parts',
  'ready',
  'invoiced',
];

export interface Job {
  id: string;
  garageId: string;
  vehicleId: string;
  customerId: string;
  title: string;
  status: JobStatus['value'];
  scheduledFor?: string;
  createdAt: string;
}
