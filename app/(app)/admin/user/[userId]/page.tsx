import { getUserById, getUserDocuments } from "@/actions/user.actions";
import AppTabs from "@/components/tab/app-tabs";
import { UserProfileHeader } from "@/components/user/user-profile-header";
import { FileText, User as UserIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import GeneralTab from "./components/general-tab";
import { UserHeader } from "./components/user-header-action";

const DocumentTab = dynamic(() => import("../components/document-tab"));

export default async function UserDetailsPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const user = await getUserById(userId);

  if (!user) notFound();

  const documents = await getUserDocuments(userId);

  const tabs = [
    {
      id: "general",
      label: "General",
      icon: <UserIcon size={16} strokeWidth={1.5} />,
      content: <GeneralTab user={user} />,
    },
    {
      id: "documents",
      label: "Documents",
      icon: <FileText size={16} strokeWidth={1.5} />,
      badgeCount: documents.length,
      content: <DocumentTab userId={userId} />,
    },
  ];

  return (
    <>
      <UserHeader userId={userId} hasImage={!!user.image} />

      <div className="w-full max-w-5xl mx-auto space-y-6 pb-8">
        <UserProfileHeader user={user} />
        <AppTabs defaultTab="general" tabs={tabs} />
      </div>
    </>
  );
}
