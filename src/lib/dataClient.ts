// Data client abstraction layer.
//
// Every function here is async and returns plain domain objects, on purpose —
// so that Phase 5.0 (Supabase cutover) means swapping the *internals* of this
// file for real Supabase calls, without touching any component that imports it.
//
// Current implementation persists to localStorage so state survives a refresh
// during development. This is a real, deployed app (not a Claude artifact), so
// localStorage is an intentional, temporary choice here — not a constraint
// workaround — and it goes away entirely at the Supabase cutover.

import type { Garage, User, GarageMember, Vehicle, Customer, Job } from '@/types';

const STORAGE_KEY = 'garageflow_db_v1';

interface Db {
  garages: Garage[];
  users: User[];
  garageMembers: GarageMember[];
  vehicles: Vehicle[];
  customers: Customer[];
  jobs: Job[];
}

function emptyDb(): Db {
  return { garages: [], users: [], garageMembers: [], vehicles: [], customers: [], jobs: [] };
}

function readDb(): Db {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyDb();
    return { ...emptyDb(), ...JSON.parse(raw) };
  } catch {
    return emptyDb();
  }
}

function writeDb(db: Db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function id() {
  return crypto.randomUUID();
}

function delay<T>(value: T, ms = 150): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

// ---- Auth ----

export async function signUpOwner(input: {
  garageName: string;
  name: string;
  email: string;
}): Promise<{ user: User; garage: Garage }> {
  const db = readDb();

  if (db.users.some((u) => u.email.toLowerCase() === input.email.toLowerCase())) {
    throw new Error('An account with this email already exists.');
  }

  const garage: Garage = {
    id: id(),
    name: input.garageName,
    slug: input.garageName.toLowerCase().trim().replace(/\s+/g, '-'),
    createdAt: new Date().toISOString(),
  };

  const user: User = {
    id: id(),
    email: input.email,
    name: input.name,
    role: 'owner',
    garageId: garage.id,
  };

  db.garages.push(garage);
  db.users.push(user);
  writeDb(db);

  return delay({ user, garage });
}

export async function inviteStaffMember(input: {
  garageId: string;
  name: string;
  email: string;
  role: 'manager' | 'staff';
}): Promise<User> {
  const db = readDb();

  if (db.users.some((u) => u.email.toLowerCase() === input.email.toLowerCase())) {
    throw new Error('An account with this email already exists.');
  }

  const user: User = {
    id: id(),
    email: input.email,
    name: input.name,
    role: input.role,
    garageId: input.garageId,
  };

  const member: GarageMember = {
    id: id(),
    garageId: input.garageId,
    userId: user.id,
    role: input.role,
    invitedAt: new Date().toISOString(),
    joinedAt: new Date().toISOString(), // no real invite-email flow yet — auto-joined in this mock
  };

  db.users.push(user);
  db.garageMembers.push(member);
  writeDb(db);

  return delay(user);
}

export async function signInStaffOrOwner(email: string): Promise<User> {
  const db = readDb();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.role !== 'customer'
  );
  if (!user) throw new Error('No account found for that email.');
  return delay(user);
}

export async function signInCustomer(email: string): Promise<User> {
  const db = readDb();
  let user = db.users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.role === 'customer'
  );
  if (!user) {
    // Mock-only convenience: real flow will require a proper customer signup step
    user = { id: id(), email, name: email.split('@')[0], role: 'customer', garageId: null };
    db.users.push(user);
    writeDb(db);
  }
  return delay(user);
}

// ---- Garage-scoped reads (every query takes garageId — mirrors the RLS-scoped
// Supabase queries this will become) ----

export async function listStaff(garageId: string): Promise<User[]> {
  const db = readDb();
  return delay(db.users.filter((u) => u.garageId === garageId && u.role !== 'customer'));
}

export async function listVehicles(garageId: string): Promise<Vehicle[]> {
  const db = readDb();
  return delay(db.vehicles.filter((v) => v.garageId === garageId));
}

export async function listCustomers(garageId: string): Promise<Customer[]> {
  const db = readDb();
  return delay(db.customers.filter((c) => c.garageId === garageId));
}

export async function listJobs(garageId: string): Promise<Job[]> {
  const db = readDb();
  return delay(db.jobs.filter((j) => j.garageId === garageId));
}

export async function createCustomer(
  garageId: string,
  input: { name: string; email?: string; phone?: string }
): Promise<Customer> {
  const db = readDb();
  const customer: Customer = {
    id: id(),
    garageId,
    createdAt: new Date().toISOString(),
    ...input,
  };
  db.customers.push(customer);
  writeDb(db);
  return delay(customer);
}

export async function createVehicle(
  garageId: string,
  input: { customerId: string; registration: string; make?: string; model?: string }
): Promise<Vehicle> {
  const db = readDb();
  const vehicle: Vehicle = {
    id: id(),
    garageId,
    createdAt: new Date().toISOString(),
    ...input,
  };
  db.vehicles.push(vehicle);
  writeDb(db);
  return delay(vehicle);
}
