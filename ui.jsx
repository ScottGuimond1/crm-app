// One config object describes every entity: which columns the table shows and
// which fields the add/edit form renders. Add a field here and it appears in
// both the form and (if you add it to columns) the table — no other changes.
import {
  LayoutGrid, Filter, Target, Briefcase, FileText,
  Users, Building2, CheckSquare,
} from "lucide-react";

export const STAGES = [
  { id: "new", label: "New", color: "var(--muted)" },
  { id: "contacted", label: "Contacted", color: "var(--blue)" },
  { id: "qualified", label: "Qualified", color: "var(--violet)" },
  { id: "proposal", label: "Proposal", color: "var(--gold)" },
  { id: "won", label: "Won", color: "var(--accent)" },
  { id: "lost", label: "Lost", color: "var(--danger)" },
];

// Status palettes for colored pills.
export const STATUS_COLORS = {
  New: "var(--blue)", Working: "var(--gold)", Qualified: "var(--accent)", Unqualified: "var(--muted)",
  Planning: "var(--blue)", Active: "var(--accent)", "On hold": "var(--gold)", Done: "var(--muted)",
  Draft: "var(--muted)", Sent: "var(--blue)", Paid: "var(--accent)", Overdue: "var(--danger)",
};

export const ICONS = {
  dashboard: LayoutGrid, leads: Filter, opportunities: Target, projects: Briefcase,
  invoices: FileText, contacts: Users, organizations: Building2, tasks: CheckSquare,
};

export const SCHEMA = {
  leads: {
    singular: "lead", label: "Leads",
    columns: [
      { key: "name", label: "Name", sub: "email" },
      { key: "company", label: "Company" },
      { key: "source", label: "Source", muted: true },
      { key: "value", label: "Value", type: "money" },
      { key: "status", label: "Status", type: "status" },
    ],
    fields: [
      { key: "name", label: "Name", required: true },
      { key: "company", label: "Company", half: true },
      { key: "owner", label: "Owner", half: true },
      { key: "email", label: "Email", type: "email", half: true },
      { key: "phone", label: "Phone", half: true },
      { key: "source", label: "Source", type: "select", half: true,
        options: ["Website", "Referral", "Email", "Event", "Cold call", "Other"] },
      { key: "status", label: "Status", type: "select", half: true,
        options: ["New", "Working", "Qualified", "Unqualified"] },
      { key: "value", label: "Estimated value", type: "money" },
      { key: "notes", label: "Notes", type: "textarea" },
    ],
  },
  projects: {
    singular: "project", label: "Projects",
    columns: [
      { key: "name", label: "Project" },
      { key: "org_id", label: "Organization", type: "ref", ref: "organizations" },
      { key: "status", label: "Status", type: "status" },
      { key: "due_date", label: "Due", type: "date" },
      { key: "owner", label: "Owner", muted: true },
    ],
    fields: [
      { key: "name", label: "Project name", required: true },
      { key: "org_id", label: "Organization", type: "ref", ref: "organizations", half: true },
      { key: "status", label: "Status", type: "select", half: true,
        options: ["Planning", "Active", "On hold", "Done"] },
      { key: "start_date", label: "Start date", type: "date", half: true },
      { key: "due_date", label: "Due date", type: "date", half: true },
      { key: "owner", label: "Owner" },
      { key: "description", label: "Description", type: "textarea" },
    ],
  },
  invoices: {
    singular: "invoice", label: "Invoices",
    columns: [
      { key: "number", label: "Number" },
      { key: "org_id", label: "Bill to", type: "ref", ref: "organizations" },
      { key: "amount", label: "Amount", type: "money" },
      { key: "due_date", label: "Due", type: "date" },
      { key: "status", label: "Status", type: "status" },
    ],
    fields: [
      { key: "number", label: "Invoice number", required: true, half: true },
      { key: "amount", label: "Amount", type: "money", half: true },
      { key: "org_id", label: "Bill to (organization)", type: "ref", ref: "organizations", half: true },
      { key: "project_id", label: "Project", type: "ref", ref: "projects", half: true },
      { key: "issue_date", label: "Issued", type: "date", half: true },
      { key: "due_date", label: "Due", type: "date", half: true },
      { key: "status", label: "Status", type: "select",
        options: ["Draft", "Sent", "Paid", "Overdue"] },
      { key: "notes", label: "Notes", type: "textarea" },
    ],
  },
  contacts: {
    singular: "contact", label: "Contacts",
    columns: [
      { key: "name", label: "Name" },
      { key: "title", label: "Title", muted: true },
      { key: "org_id", label: "Organization", type: "ref", ref: "organizations" },
      { key: "email", label: "Email", muted: true },
      { key: "phone", label: "Phone", muted: true },
    ],
    fields: [
      { key: "name", label: "Name", required: true },
      { key: "title", label: "Title", half: true },
      { key: "org_id", label: "Organization", type: "ref", ref: "organizations", half: true },
      { key: "email", label: "Email", type: "email", half: true },
      { key: "phone", label: "Phone", half: true },
      { key: "notes", label: "Notes", type: "textarea" },
    ],
  },
  organizations: {
    singular: "organization", label: "Organizations",
    columns: [
      { key: "name", label: "Name" },
      { key: "industry", label: "Industry", muted: true },
      { key: "website", label: "Website", muted: true },
      { key: "phone", label: "Phone", muted: true },
    ],
    fields: [
      { key: "name", label: "Name", required: true },
      { key: "industry", label: "Industry", half: true },
      { key: "phone", label: "Phone", half: true },
      { key: "website", label: "Website" },
      { key: "address", label: "Address" },
      { key: "notes", label: "Notes", type: "textarea" },
    ],
  },
  tasks: {
    singular: "task", label: "Tasks",
    columns: [],
    fields: [
      { key: "title", label: "Task", required: true },
      { key: "due_date", label: "Due date", type: "date" },
    ],
  },
  opportunities: {
    singular: "deal", label: "Pipeline",
    columns: [],
    fields: [
      { key: "title", label: "Deal name", required: true },
      { key: "value", label: "Value", type: "money", half: true },
      { key: "stage", label: "Stage", type: "select", half: true,
        options: STAGES.map((s) => s.id), optionLabels: STAGES.reduce((a, s) => ({ ...a, [s.id]: s.label }), {}) },
      { key: "org_id", label: "Organization", type: "ref", ref: "organizations", half: true },
      { key: "close_date", label: "Expected close", type: "date", half: true },
      { key: "owner", label: "Owner" },
      { key: "notes", label: "Notes", type: "textarea" },
    ],
  },
};

export const NAV = [
  { id: "dashboard", label: "Dashboard" },
  { id: "leads", label: "Leads" },
  { id: "opportunities", label: "Pipeline" },
  { id: "projects", label: "Projects" },
  { id: "invoices", label: "Invoices" },
  { id: "contacts", label: "Contacts" },
  { id: "organizations", label: "Organizations" },
  { id: "tasks", label: "Tasks" },
];
