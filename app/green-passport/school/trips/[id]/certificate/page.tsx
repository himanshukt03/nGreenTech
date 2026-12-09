import { SchoolPrint } from "@/components/gp/school"
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <SchoolPrint id={id} kind="certificate" />
}
