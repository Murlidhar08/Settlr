import { getUserById } from "@/actions/user.actions";
import { UserProfileHeader } from "@/components/user/user-profile-header";
import { notFound } from "next/navigation";
import UserForm from "../../components/user-form";

export default async function UserEditPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const user = await getUserById(userId);

  if (!user) notFound();

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 pb-8">
      <UserProfileHeader user={user} isEditing={true} />
      <UserForm initialData={user} />
    </div>
  );
}
