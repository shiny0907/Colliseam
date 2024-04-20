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

  let username = '';

  try {
    // setLoading(true)

    const { data: {data: any}, error }: { data: any, error: any } = await supabase
      .from('profiles')
      .select(`username`)
      .eq('id', data?.user?.id)
      .single()

    if (error) {
      throw error
    }
    const userData = data as unknown as { username: string } | null;

    if (data && userData !== null) {
      username = userData.username
      console.log('Username: ' + username)
    }
  } catch (error) {
    console.log('Error loading user data! ' + error)
  }

  if(data?.user && (username === '' || username === null) && request.nextUrl.pathname.startsWith('/accounts/setup')) {
    console.log('User is logged in, but hasnt setup their profile. Redirecting to /accounts/setup.')
    return NextResponse.next();
  } else if(data?.user && (username !== '' || username !== null) && request.nextUrl.pathname.startsWith('/accounts/setup')) {
    console.log('User is logged in and has setup their profile. Redirecting to /home.')
    const url = request.nextUrl.clone();
    url.pathname = '/home'

    return NextResponse.redirect(url)
  } else if(!data?.user && request.nextUrl.pathname.startsWith('/accounts/setup')) {
    console.log('User is not logged in and trying to go to /accounts/setup. Redirecting to login page.')
    return NextResponse.redirect('/accounts/login')
  }

  if(data?.user && request.nextUrl.pathname.startsWith('/accounts/login')) {
    console.log('User is logged in and trying to go to /accounts/login. Redirecting to /home.')
    const url = request.nextUrl.clone();
    url.pathname = '/home'

    return NextResponse.redirect(url)
  } else if(!data?.user && request.nextUrl.pathname.startsWith('/accounts/login')) {
    console.log('User is not logged in and trying to go to /accounts/login. Redirecting to login page.')
    return NextResponse.next();
  }

  if(data?.user && request.nextUrl.pathname.startsWith('/accounts/signup')) {
    console.log('User is logged in and trying to go to /accounts/signup. Redirecting to /home.')
    const url = request.nextUrl.clone();
    url.pathname = '/home'

    return NextResponse.redirect(url)
  }

  if(data?.user && request.nextUrl.pathname.startsWith('/accounts/logout')) {
    console.log('User is logged in and trying to go to /accounts/logout. Redirecting to /accounts/login.')
    const url = request.nextUrl.clone();
    url.pathname = '/home'
    return NextResponse.redirect(url)
  }

  if(request.nextUrl.pathname.startsWith('/api')){
    const url = request.nextUrl.clone();
    url.pathname = '/home'
    return NextResponse.redirect(url)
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