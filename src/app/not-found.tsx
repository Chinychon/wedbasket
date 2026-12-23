import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap page-hero">
      <h1>Page not found</h1>
      <p>
        <Link href="/en/">WedBasket 婚篮</Link>
      </p>
    </main>
  );
}
