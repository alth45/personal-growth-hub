// import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
// import { NextResponse } from 'next/server';

// // Tentukan rute mana yang BOLEH diakses tanpa login (misal: Landing Page nanti)
// // Untuk sekarang kita proteksi semuanya kecuali file statis
// const isPublicRoute = createRouteMatcher(['/sign-in(.*)', '/sign-up(.*)']);

// export default clerkMiddleware(async (auth, req) => {
//     // if (!isPublicRoute(req)) {
//     //     await auth.protect();
//     // }
//     const { userId } = await auth();

//     // Jika user sudah login DAN dia ada di halaman landing page ('/'),
//     // lempar dia ke '/dashboard'
//     if (userId && req.nextUrl.pathname === '/') {
//         return NextResponse.redirect(new URL('/homeDashboard', req.url));
//     }

//     if (!isPublicRoute(req)) {
//         await auth.protect();
//     }
// });

// export const config = {
//     matcher: [
//         // Skip Next.js internals and all static files, unless found in search params
//         '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
//         // Always run for API routes
//         '/(api|trpc)(.*)',
//     ],
// };

import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

// Pastikan '/' ada di sini
const isPublicRoute = createRouteMatcher(['/', '/sign-in(.*)', '/sign-up(.*)']);

export default clerkMiddleware(async (auth, req) => {
    const { userId } = await auth();

    // Redirect user yang sudah login jika mencoba akses Landing Page
    if (userId && req.nextUrl.pathname === '/') {
        return NextResponse.redirect(new URL('/homeDashboard', req.url));
    }

    // Lindungi route selain yang public
    if (!isPublicRoute(req)) {
        await auth.protect();
    }
});

export const config = {
    matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};