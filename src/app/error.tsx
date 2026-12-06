"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 md:py-32 lg:px-12">
      <p className="label text-link">Something went wrong</p>
      <h1 className="display-xl mt-4 !text-[clamp(3rem,10vw,8rem)]">Short circuit.</h1>
      <p className="lede mt-6 max-w-[48ch]">
        This page hit an unexpected error. You can try again, or go back to the home page.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn btn-solid">
          Try again
        </button>
        <Link href="/" className="btn btn-ghost">
          Home page
        </Link>
      </div>
    </div>
  );
}
