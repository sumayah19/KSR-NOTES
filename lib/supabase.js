import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const configured = Boolean(url && key && url.startsWith("http"));
export const sb = configured ? createClient(url, key) : null;
export const BUCKET = "notes";
export const TEACHER_NAME = process.env.NEXT_PUBLIC_TEACHER_NAME || "Your teacher";
export const SCHOOL_NAME = process.env.NEXT_PUBLIC_SCHOOL_NAME || "Government School";
export const CLASSES = [6, 7, 8, 9, 10];
