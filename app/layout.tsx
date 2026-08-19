import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans=Geist({variable:"--font-geist-sans",subsets:["latin"]});
const geistMono=Geist_Mono({variable:"--font-geist-mono",subsets:["latin"]});
export const metadata:Metadata={title:"TripProof — 출장·회의비 증빙 점검",description:"거리, 유가, 연비를 계산하고 출장·회의비 증빙 누락을 확인하는 도구",icons:{icon:"/favicon.svg",shortcut:"/favicon.svg"}};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="ko"><body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body></html>}
