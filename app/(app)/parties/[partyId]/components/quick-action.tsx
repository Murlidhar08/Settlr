"use client";

import { Button } from "@/components/ui/button";
import { Phone, Share2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface QuickActionProp {
  partyId: string
  contact?: string | null
}

const QuickActions = ({ partyId, contact }: QuickActionProp) => {
  const router = useRouter();
  const sanitizedContact = contact ? contact.replace(/[^\d+]/g, "") : "";

  const handlerStatement = () => {
    router.push(`/parties/${partyId}/statement`)
  }

  return (
    <section className="lg:px-0 lg:py-2">
      <div className="grid grid-cols-2 gap-2.5 sm:flex sm:gap-3">
        <Button
          onClick={handlerStatement}
          variant="outline"
          className="h-10 px-4 rounded-xl gap-2 font-medium cursor-pointer"
        >
          <Share2 className="h-4 w-4 stroke-[1.5]" />
          Statement
        </Button>

        {!!sanitizedContact && (
          <Button
            variant="outline"
            nativeButton={false}
            render={<a href={`tel:${sanitizedContact}`} />}
            className="h-10 px-4 rounded-xl gap-2 font-medium cursor-pointer"
          >
            <Phone className="h-4 w-4 stroke-[1.5]" />
            Call Party
          </Button>
        )}
      </div>
    </section>
  )
}

export { QuickActions };
