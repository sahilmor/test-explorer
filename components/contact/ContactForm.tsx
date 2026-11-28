"use client";

import { useFormStatus } from "react-dom";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn btn-primary btn-lg w-full sm:w-auto">
      {pending ? "Sending..." : "Send message"}
    </button>
  );
}

export default function ContactForm({ action, placeholder }: { action: (formData: FormData) => Promise<void>; placeholder: string }) {
  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className="label">First name</label>
          <input id="firstName" name="firstName" type="text" required autoComplete="given-name" className="field" />
        </div>
        <div>
          <label htmlFor="lastName" className="label">Last name</label>
          <input id="lastName" name="lastName" type="text" required autoComplete="family-name" className="field" />
        </div>
      </div>
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="field" />
      </div>
      <div>
        <label htmlFor="message" className="label">Message</label>
        <textarea id="message" name="message" required maxLength={5000} placeholder={placeholder} className="field" />
      </div>
      <SubmitButton />
    </form>
  );
}
