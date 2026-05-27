import { supabase } from '../lib/supabase';

function requireSupabase() {
  if (!supabase) throw new Error('Supabase environment variables are missing');
  return supabase;
}

export async function listCustomers() {
  const client = requireSupabase();
  const { data, error } = await client.from('customers').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createCustomer(payload) {
  const client = requireSupabase();
  const { data, error } = await client.from('customers').insert(payload).select('*').single();
  if (error) throw error;
  return data;
}

export async function listJobs(customerId, isAdmin = false) {
  const client = requireSupabase();
  let query = client
    .from('jobs')
    .select('*, customers(company_name)')
    .order('created_at', { ascending: false });
  if (!isAdmin && customerId) query = query.eq('customer_id', customerId);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function upsertJob(payload) {
  const client = requireSupabase();
  const { data, error } = await client.from('jobs').upsert(payload).select('*').single();
  if (error) throw error;
  return data;
}

export async function deleteJob(id) {
  const client = requireSupabase();
  const { error } = await client.from('jobs').delete().eq('id', id);
  if (error) throw error;
}

export async function listCandidates(customerId, isAdmin = false) {
  const client = requireSupabase();
  let query = client
    .from('candidates')
    .select('*')
    .order('created_at', { ascending: false });
  if (!isAdmin && customerId) query = query.eq('customer_id', customerId);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function upsertCandidate(payload) {
  const client = requireSupabase();
  const { data, error } = await client.from('candidates').upsert(payload).select('*').single();
  if (error) throw error;
  return data;
}

export async function deleteCandidate(id) {
  const client = requireSupabase();
  const { error } = await client.from('candidates').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadResume({ customerId, file }) {
  const client = requireSupabase();
  const filePath = `${customerId}/${crypto.randomUUID()}-${file.name}`;
  const { error } = await client.storage.from('resumes').upload(filePath, file, { upsert: false });
  if (error) throw error;
  const { data } = client.storage.from('resumes').getPublicUrl(filePath);
  return data.publicUrl;
}

export async function listApplications(customerId, isAdmin = false) {
  const client = requireSupabase();
  let query = client
    .from('applications')
    .select('*, jobs!inner(id, title, customer_id), candidates(id, full_name, email, phone, resume_url)')
    .order('created_at', { ascending: false });
  if (!isAdmin && customerId) query = query.eq('jobs.customer_id', customerId);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).filter((app) => isAdmin || app.jobs?.customer_id === customerId);
}

export async function upsertApplication(payload) {
  const client = requireSupabase();
  const { data, error } = await client.from('applications').upsert(payload).select('*').single();
  if (error) throw error;
  return data;
}

export async function updateApplicationStage(id, stage) {
  const client = requireSupabase();
  const { data, error } = await client.from('applications').update({ stage }).eq('id', id).select('*').single();
  if (error) throw error;
  return data;
}
