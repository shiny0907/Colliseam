import Link from "next/link";

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body>
                <nav className="bg-gray-100 p-4">
                    <Link href="/" className="mr-4">
                        Home
                    </Link>
                    <Link href="/students" className="mr-4">
                        Search
                    </Link>
                </nav>
                {children}
            </body>
        </html>
    );
}
