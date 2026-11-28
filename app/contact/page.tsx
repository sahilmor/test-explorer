import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import ContactForm from "@/components/contact/ContactForm";

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string }>;
}) {
  const params = await searchParams;
  const isSuccess = params.success === "true";

  async function handleSubmit(formData: FormData) {
    "use server";

    const supabase = await createClient();
    const { error } = await supabase.from("contact_messages").insert([{
      name: `${formData.get("firstName")} ${formData.get("lastName")}`,
      email: formData.get("email"),
      message: formData.get("message"),
    }]);

    if (error) throw error;
    redirect("/contact?success=true&notice=message-sent");
  }

  const contactInfo = {
    title: "Talk to us",
    description: "Have a question about Test Explorer? We're here to help.",
    email: "mor.sahil05.28@gmail.com",
    phone: "+91 93061 11259",
    companyName: "Test Explorer Inc."
  };

  return (
    <div className="page py-12 sm:py-16">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <p className="eyebrow">Contact</p>
          <h1 className="heading mt-2 text-4xl">{contactInfo.title}</h1>
          <p className="mt-4 max-w-md text-lg leading-8 text-ink-2">{contactInfo.description}</p>
          <dl className="mt-10 space-y-6">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink-3">Email</dt>
              <dd className="mt-1"><a href={`mailto:${contactInfo.email}`} className="link text-lg">{contactInfo.email}</a></dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink-3">Phone</dt>
              <dd className="mt-1"><a href={`tel:${contactInfo.phone.replace(/\s/g, '')}`} className="link text-lg">{contactInfo.phone}</a></dd>
            </div>
          </dl>
        </div>

        <div className="card p-6 sm:p-8">
          {isSuccess ? (
            <div role="status" className="py-10 text-center">
              <h2 className="heading text-2xl">Message sent</h2>
              <p className="mt-2 text-ink-2">Thanks for writing. We will reply by email.</p>
              <Link href="/contact" className="link mt-6 inline-block text-sm">Send another message</Link>
            </div>
          ) : (
            <ContactForm action={handleSubmit} placeholder="How can we help?" />
          )}
        </div>
      </div>
    </div>
  );
}
