import type { Metadata } from "next";
import { Secular_One, Signika, Chivo_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

import { OssifySidebar } from "@/components/OssifySidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

const signika = Signika({
    variable: "--font-signika",
    subsets: ["latin"],
    display: "swap",
});

const secularOne = Secular_One({
    variable: "--font-secular-one",
    weight: "400",
    subsets: ["latin"],
    display: "swap",
});

const chivoMono = Chivo_Mono({
    variable: "--font-chivo-mono",
    subsets: ["latin"],
    display: "swap",
});

export const metadata: Metadata = {
    title: "Ossify",
    description: "Ossify app",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className={`${signika.variable} ${secularOne.variable} ${chivoMono.variable} h-full antialiased`}
        >
            <body className="font-sans">
                <SidebarProvider>
                    <OssifySidebar />
                    <main className="min-h-full w-full flex flex-col">
                        <div className="w-full border-b flex items-center h-12">
                            <SidebarTrigger />
                        </div>
                        {children}
                    </main>
                </SidebarProvider>
                <Toaster richColors closeButton />
            </body>
        </html>
    );
}
