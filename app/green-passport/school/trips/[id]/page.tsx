import { SchoolTrip } from "@/components/gp/school"
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <SchoolTrip id={id} />
}
