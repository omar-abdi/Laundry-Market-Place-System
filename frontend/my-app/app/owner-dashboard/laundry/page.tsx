import { redirect } from "next/navigation";

export default function MyLaundryPage() {
  redirect("/owner-dashboard/laundry/getbylaundry");
}
