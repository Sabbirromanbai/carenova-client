import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-3xl px-4 py-28 text-center sm:px-6">
        <p className="font-display text-7xl font-extrabold tracking-tight text-[#171233]">4<span className="grad-text">0</span>4</p>
        <h1 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-[#171233]">This page took a sick day</h1>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-[#554a7d]">
          The page you are looking for does not exist or has moved. Let us get you back to care.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="grad-btn rounded-full px-7 py-3.5 text-sm font-extrabold text-white">Back to home</Link>
          <Link href="/find-specialists" className="rounded-full bg-white px-7 py-3.5 text-sm font-extrabold text-violet-800 ring-1 ring-violet-200 transition hover:ring-violet-400">Find specialists</Link>
        </div>
      </section>
      <Footer />
    </main>
  );
}
