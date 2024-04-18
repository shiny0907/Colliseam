import { type NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { updateSession } from '@/utils/supabase/middleware'
import { createClient } from '@/utils/supabase/server'
// import { redirect } from 'next/navigation'

export async function middleware(request: NextRequest) {
  const supabase = createClient()
  const { data, error } = await supabase.auth.getUser();
  
  if(!error && data?.user && request.nextUrl.pathname.startsWith('home.nexdev.org')) {
    return NextResponse.rewrite(new URL('/home', request.url))
  } else if(!error && !data?.user && request.nextUrl.pathname.startsWith('home.nexdev.org')){
    console.log('User is not logged in and trying to go to home.nexdev.org. Redirecting to login page.')
    return NextResponse.redirect('/accounts/login')
  }


  return await updateSession(request)
}

export const config = {

  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}