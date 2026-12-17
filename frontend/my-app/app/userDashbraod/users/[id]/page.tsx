import UserDetailsClient from "./UserDetailsClient";

export default async function UserDetailsPage({
  params,
}: PageProps<"/userDashbraod/users/[id]">) {
  const { id } = await params;
  return <UserDetailsClient id={id} />;
}
