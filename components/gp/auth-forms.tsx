"use client"
import * as React from "react"
import { setSessionHint } from "@/lib/gp/session-hint"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { KeyRound, LogIn } from "lucide-react"
import { get, post } from "@/lib/gp/client"
import { Btn, ErrorNote, Field, Loading, Notice, TextInput } from "./ui"

function AuthCard({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="w-full max-w-[440px] mx-auto">
      <div className="bg-card rounded-3xl p-7 sm:p-9 shadow-[0_8px_32px_rgba(0,0,0,0.06)] border border-border/80">
        <div className="flex items-center gap-3 mb-5">
          <span className="w-6 h-px bg-primary" />
          <span className="text-sm font-medium text-primary">Green Passport</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
        {sub && <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{sub}</p>}
        <div className="mt-7 space-y-4">{children}</div>
      </div>
    </div>
  )
}

const dashboardFor = (orgType: string) => `/green-passport/${orgType}`

export function LoginForm() {
  const router = useRouter()
  const params = useSearchParams()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [err, setErr] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr("")
    setBusy(true)
    try {
      const r = await post<{ orgType: string; mustChangePassword?: boolean }>("/auth/login", { email, password })
      setSessionHint()
      const next = params.get("next")
      // An admin-issued temporary password has to be replaced before anything else.
      if (r.mustChangePassword) {
        router.replace("/green-passport/change-password?required=1")
        router.refresh()
        return
      }
      router.replace(next && next.startsWith(`/green-passport/${r.orgType}`) ? next : dashboardFor(r.orgType))
      router.refresh()
    } catch (e) {
      setErr((e as Error).message)
      setBusy(false)
    }
  }
  return (
    <AuthCard title="Sign in" sub="For enrolled schools, host institutions and the nGreenTech team.">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email">
          <TextInput type="email" autoComplete="username" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password">
          <TextInput type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <ErrorNote>{err}</ErrorNote>
        <Btn type="submit" loading={busy} icon={LogIn} className="w-full h-12 rounded-xl text-sm font-semibold">
          Sign in
        </Btn>
      </form>
      <p className="text-xs text-muted-foreground leading-relaxed">
        <Link href="/green-passport/forgot-password" className="text-primary font-medium">
          Forgot your password?
        </Link>{" "}
        We will email you a link to choose a new one.
      </p>
      <p className="text-xs text-muted-foreground">
        Not enrolled yet?{" "}
        <Link href="/green-passport#register" className="text-primary font-medium">
          Register your school or institution
        </Link>
      </p>
    </AuthCard>
  )
}

export function ForgotPasswordForm() {
  const [email, setEmail] = React.useState("")
  const [err, setErr] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [sent, setSent] = React.useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr("")
    setBusy(true)
    try {
      await post("/auth/forgot-password", { email })
      setSent(true)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  if (sent)
    return (
      <AuthCard title="Check your email" sub={`If ${email} has a Green Passport account, we have sent a link to choose a new password. It stays valid for 72 hours.`}>
        <p className="text-xs text-muted-foreground leading-relaxed">Nothing in your inbox after a few minutes? Check your spam folder, or ask your organisation&apos;s Super Admin to issue you a new password.</p>
        <Link href="/green-passport/login" className="text-sm text-primary font-medium">
          Back to sign in
        </Link>
      </AuthCard>
    )
  return (
    <AuthCard title="Forgot your password?" sub="Enter the email you sign in with and we will send you a link to choose a new password.">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email">
          <TextInput type="email" autoComplete="username" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <ErrorNote>{err}</ErrorNote>
        <Btn type="submit" loading={busy} icon={KeyRound} className="w-full h-12 rounded-xl text-sm font-semibold">
          Email me a reset link
        </Btn>
      </form>
      <Link href="/green-passport/login" className="text-xs text-primary font-medium">
        Back to sign in
      </Link>
    </AuthCard>
  )
}

export function SetPasswordForm({ token }: { token: string }) {
  const router = useRouter()
  const [info, setInfo] = React.useState<{ name: string; email: string; purpose: string } | null>(null)
  const [loadErr, setLoadErr] = React.useState("")
  const [pw, setPw] = React.useState("")
  const [pw2, setPw2] = React.useState("")
  const [err, setErr] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  React.useEffect(() => {
    get(`/auth/password-token/${encodeURIComponent(token)}`).then(setInfo, (e) => setLoadErr(e.message))
  }, [token])
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr("")
    if (pw !== pw2) return setErr("The two passwords do not match.")
    setBusy(true)
    try {
      const r = await post<{ signedIn: boolean; orgType?: string }>("/auth/set-password", { token, password: pw })
      router.replace(r.signedIn && r.orgType ? dashboardFor(r.orgType) : "/green-passport/login")
      router.refresh()
    } catch (e) {
      setErr((e as Error).message)
      setBusy(false)
    }
  }
  if (loadErr)
    return (
      <AuthCard title="Link not valid">
        <Notice tone="warn">{loadErr}</Notice>
        <Link href="/green-passport/login" className="text-sm text-primary font-medium">
          Go to sign in
        </Link>
      </AuthCard>
    )
  if (!info) return <Loading />
  return (
    <AuthCard title={info.purpose === "reset" ? "Choose a new password" : "Set your password"} sub={`Hello ${info.name}. You will sign in with ${info.email}.`}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="New password" hint="At least 10 characters, with letters and numbers.">
          <TextInput type="password" autoComplete="new-password" required value={pw} onChange={(e) => setPw(e.target.value)} />
        </Field>
        <Field label="Confirm new password">
          <TextInput type="password" autoComplete="new-password" required value={pw2} onChange={(e) => setPw2(e.target.value)} />
        </Field>
        <ErrorNote>{err}</ErrorNote>
        <Btn type="submit" loading={busy} icon={KeyRound} className="w-full h-11">
          Save password and continue
        </Btn>
      </form>
    </AuthCard>
  )
}

export function ChangePasswordForm({ required = false, orgType }: { required?: boolean; orgType?: string }) {
  const router = useRouter()
  const [f, setF] = React.useState({ current: "", password: "", confirm: "" })
  const [err, setErr] = React.useState("")
  const [done, setDone] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr("")
    if (f.password !== f.confirm) return setErr("The two new passwords do not match.")
    setBusy(true)
    try {
      await post("/auth/change-password", { current: f.current, password: f.password })
      setDone(true)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  if (done)
    return (
      <AuthCard title="Password changed" sub="You have been signed out on other devices.">
        <Btn
          className="w-full h-11"
          onClick={() => {
            if (orgType) router.replace(dashboardFor(orgType))
            else router.back()
            router.refresh()
          }}
        >
          {orgType ? "Continue to your dashboard" : "Back to dashboard"}
        </Btn>
      </AuthCard>
    )
  return (
    <AuthCard
      title={required ? "Choose your own password" : "Change password"}
      sub={required ? "You signed in with a temporary password. For your security, please choose a new password before continuing." : undefined}
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label={required ? "Temporary password" : "Current password"} hint={required ? "The password from your email, or the one your administrator gave you." : undefined}>
          <TextInput type="password" autoComplete="current-password" required value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} />
        </Field>
        <Field label="New password" hint="At least 10 characters, with letters and numbers.">
          <TextInput type="password" autoComplete="new-password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        </Field>
        <Field label="Confirm new password">
          <TextInput type="password" autoComplete="new-password" required value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} />
        </Field>
        <ErrorNote>{err}</ErrorNote>
        <Btn type="submit" loading={busy} className="w-full h-11">
          Save new password
        </Btn>
      </form>
    </AuthCard>
  )
}
