import Link from "next/link";
export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
 const p=await searchParams;
 return <main className="mx-auto max-w-md px-5 py-16"><div className="glass rounded-3xl p-7"><p className="gold text-xs uppercase tracking-widest">Welcome back</p><h1 className="mt-2 text-3xl font-bold">Sign in</h1>{p.error&&<p className="mt-3 text-sm text-red-300">{p.error}</p>}
 <form action="/api/auth/login" method="post" className="mt-6 space-y-4"><label className="block text-sm">Email<input className="field mt-2" name="email" type="email" required autoComplete="email"/></label><label className="block text-sm">Password<input className="field mt-2" name="password" type="password" required autoComplete="current-password"/></label><input type="hidden" name="next" value={p.next??"/orders"}/><button className="btn w-full" type="submit">Sign in securely</button></form><p className="mt-5 text-sm text-slate-400">New here? <Link className="gold" href="/register">Create an account</Link></p></div></main>;
}
