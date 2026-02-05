// "use client" // Wajib Client Component biar Hydration aman
// import { UserButton, ClerkLoading, ClerkLoaded } from '@clerk/nextjs';

// export default function UserArea() {
//     return (
//         <div className="scale-110 relative min-w-[32px] min-h-[32px]">
//             {/* Loading State */}
//             <ClerkLoading>
//                 <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-700 animate-pulse" />
//             </ClerkLoading>

//             {/* Loaded State */}
//             <ClerkLoaded>
//                 <UserButton afterSignOutUrl="/" />
//             </ClerkLoaded>
//         </div>
//     );
// }

"use client"
import { UserButton, ClerkLoading, ClerkLoaded } from '@clerk/nextjs';

export default function UserArea() {
    return (
        <div className="scale-110 relative min-w-[32px] min-h-[32px]">
            <ClerkLoading>
                <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-700 animate-pulse" />
            </ClerkLoading>

            <ClerkLoaded>
                {/* TAMBAHKAN afterSignOutUrl="/" SECARA EKSPLISIT */}
                <UserButton afterSignOutUrl="/" />
            </ClerkLoaded>
        </div>
    );
}