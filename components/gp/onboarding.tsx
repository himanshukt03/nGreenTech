"use client"
import * as React from "react"
import { SuccessMark, rise } from "@/components/gp/success-mark"
import { Building2, ClipboardList, Compass, IndianRupee, KeyRound, MapPin, Truck, User, type LucideIcon } from "lucide-react"
import { HOST_CATEGORIES } from "@/lib/gp/config"
import { get, parseLatLng, post } from "@/lib/gp/client"
import { Btn, ErrorNote, Field, Grid, Loading, MapEmbed, Notice, Select, TextArea, TextInput } from "./ui"
import { PhotoUploader, type Photo } from "./shared"

type Reg = { type: "school" | "host"; status: string; basic: Record<string, string>; detailed: Record<string, any> | null; photos: Photo[] }

function Section({ icon: Icon, title, hint, children }: { icon: LucideIcon; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="bg-card rounded-2xl border border-border/80 shadow-xs p-5 sm:p-6">
      <div className="flex items-start gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          {hint && <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{hint}</p>}
        </div>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

function initial(reg: Reg) {
  const b = reg.basic
  if (reg.detailed) return reg.detailed
  return reg.type === "host"
    ? {
        orgName: b.orgName, contactPerson: b.contactPerson, designation: b.designation, phone: b.phone, email: b.email, website: b.website,
        category: b.category, subcategory: "", publicTitle: "", overview: "", whatYouSee: "", experience: "", duration: "2 to 3 hours",
        minGroup: 40, maxGroup: 60, availableDays: "", address: "", area: b.area, city: "Bengaluru", pincode: "", lat: "", lng: "",
        photos: [], facilities: "", siteRules: "", expectedPrice: "", gstin: "", pan: "", bankAccountName: "", bankAccountNumber: "", bankIfsc: "",
        superAdminName: b.contactPerson, superAdminEmail: b.email, superAdminPhone: b.phone,
      }
    : {
        schoolName: b.orgName, board: "", address: "", area: b.area, pincode: "", phone: b.phone, principalName: "", coordinatorName: b.contactPerson,
        coordinatorPhone: b.phone, coordinatorEmail: b.email, students: b.students, sections: "", storage: "Yes", preferredPickupDay: "", driveFrequency: "", firstDriveDate: "",
        billingName: b.orgName, gstin: "", superAdminName: b.contactPerson, superAdminEmail: b.email, superAdminPhone: b.phone,
      }
}

export function OnboardingForm({ token }: { token: string }) {
  const [reg, setReg] = React.useState<Reg | null>(null)
  const [loadErr, setLoadErr] = React.useState("")
  const [d, setD] = React.useState<Record<string, any>>({})
  const [photos, setPhotos] = React.useState<Photo[]>([])
  const [mapText, setMapText] = React.useState("")
  const [err, setErr] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [done, setDone] = React.useState(false)

  React.useEffect(() => {
    get<Reg>(`/onboarding/${encodeURIComponent(token)}`).then(
      (r) => {
        setReg(r)
        const init = initial(r)
        setD(init)
        setPhotos(r.photos ?? [])
      },
      (e) => setLoadErr(e.message),
    )
  }, [token])

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setD((s) => ({ ...s, [k]: e.target.value }))
  const cat = HOST_CATEGORIES.find((c) => c.key === d.category)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr("")
    setBusy(true)
    try {
      const body: Record<string, unknown> = { ...d, photos: photos.map((p) => p.key) }
      if (reg.type !== "host") {
        // The coordinator is also the dashboard Super Admin, so one set of details serves both.
        body.superAdminName = d.coordinatorName
        body.superAdminEmail = d.coordinatorEmail
        body.superAdminPhone = d.coordinatorPhone
      }
      await post(`/onboarding/${encodeURIComponent(token)}`, body)
      setDone(true)
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (loadErr)
    return (
      <div className="max-w-xl mx-auto mt-12">
        <Notice tone="warn">{loadErr}</Notice>
      </div>
    )
  if (!reg) return <Loading />

  if (done || reg.status === "approved")
    return (
      <div role="status" className="motion-safe:animate-gp-rise max-w-xl mx-auto mt-12 bg-card rounded-3xl border border-border p-8 text-center shadow-sm">
        <SuccessMark />
        <h1 className="motion-safe:animate-gp-rise text-2xl font-bold text-foreground" style={rise(0.2)}>{reg.status === "approved" ? "You are enrolled" : "Thank you!"}</h1>
        <p className="motion-safe:animate-gp-rise mt-2 text-sm text-muted-foreground leading-relaxed" style={rise(0.3)}>
          {reg.status === "approved"
            ? "Your Green Passport account is active. Please check your email for the link to set your password."
            : "We have received your detailed form. The nGreenTech team will review it and email the dashboard login details to the person you named."}
        </p>
      </div>
    )

  const closed = !["detailed_sent", "detailed_submitted"].includes(reg.status)
  const isHost = reg.type === "host"

  return (
    <form onSubmit={submit} className="max-w-4xl mx-auto mt-4 space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-0.5 bg-primary rounded-full" />
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">{isHost ? "Host institution" : "School"} enrolment</span>
        </div>
        <h1 className="text-3xl font-bold text-foreground tracking-tight">Detailed form</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {reg.basic.orgName} · Fields marked <span className="text-destructive">*</span> are required. You can come back to this link and update your answers until nGreenTech approves them.
        </p>
      </div>
      {closed && <Notice tone="warn">This form is closed.</Notice>}
      {reg.status === "detailed_submitted" && <Notice tone="ok">You have already submitted this form. You can update and resubmit it until nGreenTech approves it.</Notice>}

      {isHost ? (
        <>
          <Section icon={Building2} title="Organisation" hint="These details stay private. Schools see your name only after their booking is confirmed and paid.">
            <Grid>
              <Field label="Registered organisation name" required><TextInput value={d.orgName ?? ""} onChange={set("orgName")} required /></Field>
              <Field label="Website"><TextInput value={d.website ?? ""} onChange={set("website")} placeholder="https://" /></Field>
              <Field label="Contact person for visits" required><TextInput value={d.contactPerson ?? ""} onChange={set("contactPerson")} required /></Field>
              <Field label="Designation"><TextInput value={d.designation ?? ""} onChange={set("designation")} /></Field>
              <Field label="Phone" required><TextInput type="tel" value={d.phone ?? ""} onChange={set("phone")} required /></Field>
              <Field label="Email" required><TextInput type="email" value={d.email ?? ""} onChange={set("email")} required /></Field>
            </Grid>
          </Section>

          <Section icon={Compass} title="Your listing" hint="This is what schools see. Every host uses the same format. Please don't mention your organisation's name here.">
            <Grid>
              <Field label="Category" required>
                <Select value={d.category ?? ""} onChange={(e) => setD({ ...d, category: e.target.value, subcategory: "" })} placeholder="Choose" options={HOST_CATEGORIES.map((c) => ({ value: c.key, label: c.name }))} required />
              </Field>
              <Field label="Subcategory" required>
                <Select value={d.subcategory ?? ""} onChange={set("subcategory")} placeholder="Choose" options={[...(cat?.subs ?? [])]} required />
              </Field>
            </Grid>
            <Field label="Listing title" required hint="For example: “Two-wheeler assembly line tour”. No organisation name.">
              <TextInput value={d.publicTitle ?? ""} onChange={set("publicTitle")} maxLength={80} required />
            </Field>
            <Field label="Overview" required hint="What your organisation does and why this visit will interest students.">
              <TextArea rows={5} value={d.overview ?? ""} onChange={set("overview")} required />
            </Field>
            <Grid>
              <Field label="What students will see" hint="One item per line.">
                <TextArea rows={5} value={d.whatYouSee ?? ""} onChange={set("whatYouSee")} placeholder={"Welcome and safety briefing\nAssembly line\nQuality testing lab"} />
              </Field>
              <Field label="What students will experience and learn" hint="One item per line.">
                <TextArea rows={5} value={d.experience ?? ""} onChange={set("experience")} placeholder={"How products are made\nCareers in engineering"} />
              </Field>
            </Grid>
            <Grid cols={3}>
              <Field label="Visit duration"><TextInput value={d.duration ?? ""} onChange={set("duration")} /></Field>
              <Field label="Minimum group size" hint="At least 40."><TextInput type="number" min={40} value={d.minGroup ?? ""} onChange={set("minGroup")} /></Field>
              <Field label="Maximum group size"><TextInput type="number" min={40} value={d.maxGroup ?? ""} onChange={set("maxGroup")} /></Field>
            </Grid>
            <Field label="Preferred days and times for visits"><TextInput value={d.availableDays ?? ""} onChange={set("availableDays")} placeholder="For example: Tuesdays and Thursdays, 10:00 to 12:30" /></Field>
          </Section>

          <Section icon={Compass} title="Photos" hint="Bright photos of the spaces students will visit. At least one is required.">
            <PhotoUploader photos={photos} onChange={setPhotos} uploadPath={`/onboarding/${encodeURIComponent(token)}/photo`} />
          </Section>

          <Section icon={MapPin} title="Address and map" hint="Only the area is shown publicly. The full address and map are shared with a school after its booking is confirmed.">
            <Field label="Full address" required><TextArea rows={2} value={d.address ?? ""} onChange={set("address")} required /></Field>
            <Grid cols={3}>
              <Field label="Area or locality (shown publicly)" required><TextInput value={d.area ?? ""} onChange={set("area")} required /></Field>
              <Field label="City"><TextInput value={d.city ?? ""} onChange={set("city")} /></Field>
              <Field label="PIN code"><TextInput inputMode="numeric" maxLength={6} value={d.pincode ?? ""} onChange={set("pincode")} /></Field>
            </Grid>
            <Field label="Map location" hint="Paste a Google Maps link, or type latitude, longitude (for example 12.9716, 77.5946).">
              <TextInput
                value={mapText}
                onChange={(e) => {
                  setMapText(e.target.value)
                  const p = parseLatLng(e.target.value)
                  if (p) setD((s) => ({ ...s, lat: p.lat, lng: p.lng }))
                }}
                placeholder={d.lat ? `${d.lat}, ${d.lng}` : "https://maps.google.com/…"}
              />
            </Field>
            {d.lat !== "" && d.lat != null ? <MapEmbed lat={Number(d.lat)} lng={Number(d.lng)} height={220} /> : null}
          </Section>

          <Section icon={ClipboardList} title="Facilities and site rules">
            <Grid>
              <Field label="Facilities for visitors" hint="One per line."><TextArea rows={4} value={d.facilities ?? ""} onChange={set("facilities")} placeholder={"Restrooms\nDrinking water\nBus parking"} /></Field>
              <Field label="Site rules" hint="One per line."><TextArea rows={4} value={d.siteRules ?? ""} onChange={set("siteRules")} placeholder={"Closed shoes required\nNo photography in production areas"} /></Field>
            </Grid>
          </Section>

          <Section icon={IndianRupee} title="Payment details" hint="nGreenTech pays you this amount for every student who attends, after each visit.">
            <Grid>
              <Field label="Your price per student (₹)" required><TextInput type="number" min={1} value={d.expectedPrice ?? ""} onChange={set("expectedPrice")} required /></Field>
              <Field label="GSTIN"><TextInput value={d.gstin ?? ""} onChange={set("gstin")} /></Field>
              <Field label="Bank account name"><TextInput value={d.bankAccountName ?? ""} onChange={set("bankAccountName")} /></Field>
              <Field label="Bank account number"><TextInput value={d.bankAccountNumber ?? ""} onChange={set("bankAccountNumber")} /></Field>
              <Field label="IFSC"><TextInput value={d.bankIfsc ?? ""} onChange={set("bankIfsc")} /></Field>
              <Field label="PAN"><TextInput value={d.pan ?? ""} onChange={set("pan")} /></Field>
            </Grid>
          </Section>
        </>
      ) : (
        <>
          <Section icon={Building2} title="School details">
            <Grid>
              <Field label="School name" required><TextInput value={d.schoolName ?? ""} onChange={set("schoolName")} required /></Field>
              <Field label="Board"><Select value={d.board ?? ""} onChange={set("board")} placeholder="Choose" options={["CBSE", "ICSE", "State Board", "IB", "IGCSE", "Other"]} /></Field>
            </Grid>
            <Field label="Address" required><TextArea rows={2} value={d.address ?? ""} onChange={set("address")} required /></Field>
            <Grid cols={3}>
              <Field label="Area or locality" required><TextInput value={d.area ?? ""} onChange={set("area")} required /></Field>
              <Field label="PIN code"><TextInput inputMode="numeric" maxLength={6} value={d.pincode ?? ""} onChange={set("pincode")} /></Field>
              <Field label="School phone"><TextInput value={d.phone ?? ""} onChange={set("phone")} /></Field>
            </Grid>
            <Grid cols={3}>
              <Field label="Principal's name" required><TextInput value={d.principalName ?? ""} onChange={set("principalName")} required /></Field>
              <Field label="Students in Grades 4 to 9"><TextInput type="number" value={d.students ?? ""} onChange={set("students")} /></Field>
              <Field label="Number of sections"><TextInput value={d.sections ?? ""} onChange={set("sections")} /></Field>
            </Grid>
          </Section>
          <Section icon={User} title="Programme coordinator" hint="The teacher who looks after the e-waste collection point and trips. The coordinator also receives the dashboard login and admin details, and can add colleagues and assign roles.">
            <Grid cols={3}>
              <Field label="Name" required><TextInput value={d.coordinatorName ?? ""} onChange={set("coordinatorName")} required /></Field>
              <Field label="Phone" required><TextInput type="tel" value={d.coordinatorPhone ?? ""} onChange={set("coordinatorPhone")} required /></Field>
              <Field label="Email (used to sign in)" required><TextInput type="email" value={d.coordinatorEmail ?? ""} onChange={set("coordinatorEmail")} required /></Field>
            </Grid>
          </Section>
          <Section icon={Truck} title="Collection and billing">
            <Grid>
              <Field label="Covered storage for 7 collection bins?"><Select value={d.storage ?? ""} onChange={set("storage")} options={["Yes", "No", "Can arrange"]} /></Field>
              <Field label="Preferred pickup day"><Select value={d.preferredPickupDay ?? ""} onChange={set("preferredPickupDay")} placeholder="Any day" options={["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]} /></Field>
              <Field label="Frequency of e-waste drive" required><Select value={d.driveFrequency ?? ""} onChange={set("driveFrequency")} placeholder="Choose" options={["Once every two months", "Once every three months"]} required /></Field>
              <Field label="Date for first e-waste drive" required><TextInput type="date" min={new Date().toISOString().slice(0, 10)} value={d.firstDriveDate ?? ""} onChange={set("firstDriveDate")} required /></Field>
              <Field label="Billing name"><TextInput value={d.billingName ?? ""} onChange={set("billingName")} /></Field>
              <Field label="GSTIN (if any)"><TextInput value={d.gstin ?? ""} onChange={set("gstin")} /></Field>
            </Grid>
          </Section>
        </>
      )}

      {isHost && <Section icon={KeyRound} title="Dashboard Super Admin" hint="This person receives the dashboard sign-in link and can add colleagues and assign roles (Admin, Finance).">
        <Grid cols={3}>
          <Field label="Name" required><TextInput value={d.superAdminName ?? ""} onChange={set("superAdminName")} required /></Field>
          <Field label="Email (used to sign in)" required><TextInput type="email" value={d.superAdminEmail ?? ""} onChange={set("superAdminEmail")} required /></Field>
          <Field label="Phone"><TextInput value={d.superAdminPhone ?? ""} onChange={set("superAdminPhone")} /></Field>
        </Grid>
      </Section>}

      <ErrorNote>{err}</ErrorNote>
      <div className="flex justify-end">
        <Btn type="submit" loading={busy} disabled={closed} className="h-11 px-7">
          Submit detailed form
        </Btn>
      </div>
    </form>
  )
}
