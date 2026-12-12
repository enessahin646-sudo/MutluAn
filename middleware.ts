import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    } }
  );
  const { data: { user } } = await supabase.auth.getUser();
  if (request.nextUrl.pathname.startsWith('/panel') && !user) {
    const url = request.nextUrl.clone(); url.pathname = '/giris'; url.searchParams.set('next', '/panel');
    return NextResponse.redirect(url);
  }
  if ((request.nextUrl.pathname === '/giris' || request.nextUrl.pathname === '/kayit') && user) {
    const url = request.nextUrl.clone(); url.pathname = '/panel'; url.search = '';
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = { matcher: ['/panel/:path*', '/giris', '/kayit'] };
