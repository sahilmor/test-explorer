import SignupForm from "@/components/auth/SignupForm";
import { createClient } from "@/lib/supabase/server";
import { getSafeInternalPath } from "@/lib/security/internal-redirect";
import { redirect } from "next/navigation";

export default async function SignupPage(props: {
  searchParams: Promise<{ next?: string; email?: string }>;
}) {
  const { next, email } = await props.searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect(getSafeInternalPath(next) ?? "/categories");

  return <SignupForm redirectTo={next} prefilledEmail={email} />;
}
