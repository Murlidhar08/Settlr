import { UserProfileHeader } from "@/components/user/user-profile-header";
import UserForm from "../components/user-form";

export default function UserAddPage() {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 pb-8">
      <UserProfileHeader user={null} isEditing={false} />
      <UserForm backUrl="/admin/user" />
    </div>
  );
}
