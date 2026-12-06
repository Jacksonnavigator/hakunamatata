// Types for the admin leads API (enquiries and bookings).
import type { LeadStatus } from '@shared/admin';

export type LeadKind = 'enquiries' | 'bookings';

export interface EnquiryRow {
  id: string;
  type: 'PLAN_MY_SAFARI' | 'TOUR' | 'CONTACT';
  status: LeadStatus;
  name: string;
  email: string;
  country: string | null;
  arrivalDate: string | null;
  adults: number;
  children: number;
  estimateLowUsd: number | null;
  estimateHighUsd: number | null;
  createdAt: string;
  tour: { title: string } | null;
}

export interface BookingRow {
  id: string;
  reference: string;
  status: LeadStatus;
  name: string;
  email: string;
  tourTitle: string;
  startDate: string;
  adults: number;
  children: number;
  /** Null for quote requests made while prices are hidden. */
  totalEstimateUsd: number | null;
  depositUsd: number | null;
  createdAt: string;
}

export interface EnquiryDetail extends EnquiryRow {
  phone: string | null;
  departureDate: string | null;
  interests: string[] | null;
  budget: string | null;
  accommodation: string | null;
  message: string | null;
  internalNotes: string | null;
  updatedAt: string;
}

export interface BookingDetail extends BookingRow {
  phone: string | null;
  country: string | null;
  message: string | null;
  paymentProvider: string | null;
  paymentRef: string | null;
  internalNotes: string | null;
  updatedAt: string;
}

export interface Paged<T> {
  data: T[];
  meta: { total: number; page: number; pageSize: number; pages: number };
}

export interface Dashboard {
  counts: { enquiries: Record<LeadStatus, number>; bookings: Record<LeadStatus, number>; total: Record<LeadStatus, number> };
  latestEnquiries: EnquiryRow[];
  latestBookings: BookingRow[];
}

export const ENQUIRY_TYPE_LABEL: Record<EnquiryRow['type'], string> = {
  PLAN_MY_SAFARI: 'Plan my safari',
  TOUR: 'Tour enquiry',
  CONTACT: 'Contact',
};

export const usd = (n: number | null | undefined) => (n == null ? '—' : `US$${n.toLocaleString('en-US')}`);
