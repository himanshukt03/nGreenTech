"use client"
import * as React from "react"
import { ArrowRight, CheckCircle2, GraduationCap, Factory } from "lucide-react"
import { HOST_CATEGORIES } from "@/lib/gp/config"
import { post } from "@/lib/gp/client"
import { cn } from "@/lib/utils"
import { Btn, ErrorNote, Field, Grid, Select, TextArea, TextInput } from "./ui"

const blank = { orgName: "", area: "", contactPerson: "", designation: "", phone: "", email: "", website: "", category: "", students: "", note: "", consent: false, company: "" }

export function RegisterForm() {
  const [type, setType] = React.useState<"school" | "host">("school")
  const [f, setF] = React.useState(blank)
  const [err, setErr] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [done, setDone] = React.useState(false)
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value })

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (f.company) return // honeypot
    setErr("")
    setBusy(true)
    try {
      const { company: _c, ...body } = f
      await post("/public/register", { ...body, type })
      setDone(true)
      setF(blank)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (done)
    return (
      <div className="motion-safe:animate-gp-rise bg-card rounded-2xl lg:rounded-3xl p-8 shadow-sm border border-border text-center" role="status">
        <div className="relative w-16 h-16 mx-auto mb-4">
          <span aria-hidden="true" className="motion-safe:animate-gp-ring absolute inset-0 rounded-full bg-primary/25 motion-reduce:hidden" />
          <div className="motion-safe:animate-gp-pop relative w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray="26" className="motion-safe:animate-gp-draw" />
            </svg>
          </div>
        </div>
        <h3 className="motion-safe:animate-gp-rise text-2xl font-bold text-foreground" style={{ animationDelay: ".2s" }}>Thank you for registering!</h3>
        <p className="motion-safe:animate-gp-rise mt-2 text-sm text-muted-foreground max-w-md mx-auto leading-relaxed" style={{ animationDelay: ".3s" }}>
          The nGreenTech team will review your details and email you a detailed form. Once you are enrolled, your Super Admin receives a link to set up the Green Passport dashboard.
        </p>
        <div className="motion-safe:animate-gp-rise" style={{ animationDelay: ".4s" }}>
          <Btn className="mt-6" variant="outline" onClick={() => setDone(false)}>
            Register another
          </Btn>
        </div>
      </div>
    )

  return (
    <form onSubmit={submit} className="bg-card rounded-2xl lg:rounded-3xl p-5 sm:p-7 lg:p-8 shadow-sm border border-border space-y-4">
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-muted/60 border border-border/60" role="tablist">
        {(
          [
            ["school", "I represent a school", GraduationCap],
            ["host", "I represent a host institution", Factory],
          ] as const
        ).map(([v, label, Icon]) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={type === v}
            onClick={() => {
              setType(v)
              setErr("")
            }}
            className={cn("flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors", type === v ? "bg-card text-primary shadow-xs" : "text-muted-foreground hover:text-foreground")}
          >
            <Icon className="w-4 h-4 hidden sm:block" />
            {label}
          </button>
        ))}
      </div>

      <div className="hidden" aria-hidden="true">
        <input tabIndex={-1} autoComplete="off" value={f.company} onChange={set("company")} name="company" />
      </div>

      <Grid>
        <Field label={type === "school" ? "School name" : "Organisation name"} required>
          <TextInput value={f.orgName} onChange={set("orgName")} required />
        </Field>
        <Field label="Area or locality in Bengaluru" required>
          <TextInput value={f.area} onChange={set("area")} placeholder="For example: Whitefield" required />
        </Field>
        <Field label="Contact person" required>
          <TextInput value={f.contactPerson} onChange={set("contactPerson")} required />
        </Field>
        <Field label="Designation">
          <TextInput value={f.designation} onChange={set("designation")} placeholder={type === "school" ? "For example: Principal" : "For example: CSR Manager"} />
        </Field>
        <Field label="Phone" required>
          <TextInput type="tel" value={f.phone} onChange={set("phone")} required />
        </Field>
        <Field label="Email" required>
          <TextInput type="email" value={f.email} onChange={set("email")} required />
        </Field>
        {type === "school" ? (
          <Field label="Approx. students in Grades 4 to 9">
            <TextInput type="number" min={0} value={f.students} onChange={set("students")} />
          </Field>
        ) : (
          <>
            <Field label="Category" required>
              <Select value={f.category} onChange={set("category")} placeholder="Choose a category" options={HOST_CATEGORIES.map((c) => ({ value: c.key, label: c.name }))} required />
            </Field>
            <Field label="Website">
              <TextInput value={f.website} onChange={set("website")} placeholder="https://" />
            </Field>
          </>
        )}
      </Grid>
      <Field label={type === "school" ? "Anything you'd like us to know?" : "What could students see at your site?"}>
        <TextArea rows={3} value={f.note} onChange={set("note")} />
      </Field>
      <label className="flex items-start gap-2.5 text-xs text-muted-foreground leading-relaxed cursor-pointer">
        <input type="checkbox" className="mt-0.5 accent-[var(--primary)]" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} required />
        <span>
          I agree that nGreenTech may contact me about Green Passport and store these details as described in the{" "}
          <a href="/privacy" className="text-primary font-medium hover:underline">
            privacy policy
          </a>
          .
        </span>
      </label>
      <ErrorNote>{err}</ErrorNote>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <span className="text-xs text-muted-foreground">After review, we&apos;ll email you a detailed form to complete your enrolment.</span>
        <Btn type="submit" loading={busy} className="h-11 px-6">
          Register {type === "school" ? "my school" : "as a host"}
          <ArrowRight className="w-4 h-4" />
        </Btn>
      </div>
    </form>
  )
}
