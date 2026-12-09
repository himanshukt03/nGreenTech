"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

/** Goes back one page in the visitor's history, or to the home page when there is nothing to go back to. */
const BackButton = ({ className = "" }: { className?: string }) => {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
      className={className}
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Go back
    </button>
  );
};

export default BackButton;
