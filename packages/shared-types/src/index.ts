export type UserRole = 'admin' | 'designer' | 'operator' | 'cashier' | 'delivery' | 'customer'

export type JobStage =
  | 'inquiry'
  | 'design'
  | 'approval'
  | 'printing'
  | 'finishing'
  | 'packaging'
  | 'delivery'
  | 'completed'
  | 'cancelled'

export type QuoteStatus = 'draft' | 'sent' | 'approved' | 'rejected' | 'expired'

export type InvoiceStatus = 'unpaid' | 'partial' | 'paid' | 'overdue'

export type PaymentMethod = 'mtn_momo' | 'telecel_cash' | 'airteltigo' | 'card' | 'bank_transfer' | 'cash'

export type FileCheckStatus = 'pending' | 'passed' | 'failed' | 'warning'

export interface Organization {
  id: string
  name: string
  slug: string
  logo_url?: string
  phone?: string
  email?: string
  address?: string
  city?: string
  country: string
  currency: string
  created_at: string
}

export interface User {
  id: string
  org_id: string
  email: string
  full_name: string
  role: UserRole
  avatar_url?: string
  phone?: string
  is_active: boolean
  created_at: string
}

export interface Customer {
  id: string
  org_id: string
  full_name: string
  email?: string
  phone: string
  company?: string
  address?: string
  total_orders: number
  total_spent: number
  created_at: string
}

export interface QuoteItem {
  id: string
  quote_id: string
  description: string
  quantity: number
  unit_price: number
  subtotal: number
  material?: string
  dimensions?: string
  finishing?: string
}

export interface Quote {
  id: string
  org_id: string
  customer_id: string
  reference: string
  status: QuoteStatus
  items: QuoteItem[]
  subtotal: number
  tax: number
  total: number
  notes?: string
  valid_until: string
  ai_generated: boolean
  whatsapp_sent: boolean
  created_by: string
  created_at: string
  customer?: Customer
}

export interface Job {
  id: string
  org_id: string
  customer_id: string
  quote_id?: string
  reference: string
  title: string
  stage: JobStage
  assigned_to?: string
  machine_id?: string
  deadline?: string
  priority: 'low' | 'normal' | 'high' | 'urgent'
  notes?: string
  created_at: string
  updated_at: string
  customer?: Customer
  files?: JobFile[]
  stages?: JobStageRecord[]
}

export interface JobStageRecord {
  id: string
  job_id: string
  stage: JobStage
  started_at: string
  completed_at?: string
  completed_by?: string
  notes?: string
}

export interface JobFile {
  id: string
  job_id: string
  name: string
  url: string
  size: number
  mime_type: string
  version: number
  check_status: FileCheckStatus
  check_results?: FileCheckResult
  uploaded_by: string
  created_at: string
}

export interface FileCheckResult {
  resolution_ok: boolean
  color_profile_ok: boolean
  bleed_ok: boolean
  dimensions_ok: boolean
  fonts_ok: boolean
  warnings: string[]
  errors: string[]
}

export interface Machine {
  id: string
  org_id: string
  name: string
  type: string
  model?: string
  status: 'available' | 'busy' | 'maintenance' | 'offline'
  hourly_rate: number
  created_at: string
}

export interface InventoryItem {
  id: string
  org_id: string
  name: string
  category: string
  unit: string
  quantity: number
  reorder_level: number
  unit_cost: number
  supplier?: string
  supplier_phone?: string
  created_at: string
}

export interface InventoryMovement {
  id: string
  item_id: string
  org_id: string
  type: 'in' | 'out'
  quantity: number
  reference?: string
  note?: string
  created_by: string
  created_at: string
}

export interface Invoice {
  id: string
  org_id: string
  job_id?: string
  quote_id?: string
  customer_id: string
  reference: string
  status: InvoiceStatus
  subtotal: number
  tax: number
  total: number
  amount_paid: number
  due_date: string
  created_at: string
  customer?: Customer
}

export interface Payment {
  id: string
  invoice_id: string
  org_id: string
  amount: number
  method: PaymentMethod
  reference?: string
  created_at: string
}

export interface AIChatSession {
  id: string
  org_id: string
  customer_id?: string
  channel: 'whatsapp' | 'web' | 'mobile'
  phone?: string
  messages: ChatMessage[]
  created_at: string
  updated_at: string
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface Notification {
  id: string
  org_id: string
  user_id?: string
  title: string
  body: string
  type: 'job' | 'quote' | 'inventory' | 'payment' | 'system'
  read: boolean
  link?: string
  created_at: string
}

export interface QuotationRequest {
  description: string
  customer_name?: string
  phone?: string
  org_id: string
}

export interface QuotationResult {
  items: QuoteItem[]
  subtotal: number
  tax: number
  total: number
  turnaround_days: number
  notes: string
  raw_ai_response: string
}

export interface DashboardStats {
  total_jobs: number
  active_jobs: number
  completed_today: number
  pending_quotes: number
  revenue_today: number
  revenue_month: number
  low_stock_count: number
  overdue_jobs: number
}
