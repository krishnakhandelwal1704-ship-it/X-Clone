import Link from "next/link";

export function RichText({ text }: { text: string }) {
  const tokens = text.split(/(\s+)/);

  return (
    <p className="whitespace-pre-wrap text-sm">
      {tokens.map((token, idx) => {
        if (/^@[a-zA-Z0-9_]{3,20}$/.test(token)) {
          const handle = token.slice(1).toLowerCase();
          return (
            <Link key={idx} href={`/${handle}`} className="text-sky-500 hover:underline">
              {token}
            </Link>
          );
        }
        if (/^#[a-zA-Z0-9_]{1,60}$/.test(token)) {
          const tag = encodeURIComponent(token.slice(1).toLowerCase());
          return (
            <Link key={idx} href={`/search?q=%23${tag}`} className="text-sky-500 hover:underline">
              {token}
            </Link>
          );
        }
        return <span key={idx}>{token}</span>;
      })}
    </p>
  );
}
