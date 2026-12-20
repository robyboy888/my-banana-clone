import { supabase } from "../src/lib/supabase"; 
import HomeClient from "./HomeClient";
import React from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import Link from "next/link";

// 禁用缓存，确保每次访问都抓取最新数据
export const revalidate = 0; 

export default async function Page() {
    let initialData = [];

    try {
        // 从 Supabase 获取数据
        const { data, error } = await supabase
            .from('prompts')
            .select('*')
            .order('created_at', { ascending: false });

        if (!error && data) {
            initialData = data;
        }
    } catch (err) {
        console.error("数据库抓取失败:", err);
    }

    return (
        <div className="min-h-screen bg-white dark:bg-[#0f1115] transition-colors duration-500">
            
            {/* 1. 顶部导航栏 (采用深灰色 bg-[#1a1c20] 与下方极黑区分) */}
            <header className="sticky top-0 z-[60] w-full border-b border-white/5 bg-[#1a1c20]/95 backdrop-blur-md">
                <div className="max-w-[1600px] mx-auto px-8 min-h-16 py-2 flex items-center justify-between">
                    {/* 左侧 Logo */}
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#3fc1c0] rounded-lg flex items-center justify-center shadow-lg shadow-[#3fc1c0]/20">
                            <span className="text-white font-black text-sm">B</span>
                        </div>
                        <h1 className="text-sm font-black tracking-tighter text-white uppercase flex items-center gap-1">
                            BANANA <span className="text-[#3fc1c0]">CLONE</span>
                        </h1>
                    </div>
                    
                    {/* 右侧 功能区 */}
                    <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
                        <ThemeToggle />
                        <Link 
                            href="/visual-os" 
                            className="text-[10px] font-black tracking-widest uppercase px-3 sm:px-5 py-2 rounded-full bg-[#3fc1c0] text-[#0f1115] hover:bg-white transition-all shadow-sm shadow-[#3fc1c0]/20"
                        >
                            视觉 OS
                        </Link>
                        <Link 
                            href="/zodiac" 
                            className="hidden md:inline-flex text-[10px] font-black tracking-widest uppercase px-3 sm:px-5 py-2 rounded-full bg-white/10 text-white hover:bg-[#3fc1c0] transition-all shadow-sm"
                        >
                            ZODIAC 3D
                        </Link>
                        <Link 
                            href="/solar-system" 
                            className="hidden md:inline-flex text-[10px] font-black tracking-widest uppercase px-3 sm:px-5 py-2 rounded-full bg-white/10 text-white hover:bg-[#3fc1c0] transition-all shadow-sm"
                        >
                            SOLAR 3D
                        </Link>
                        <Link 
                            href="/gusu-3d" 
                            className="hidden md:inline-flex text-[10px] font-black tracking-widest uppercase px-3 sm:px-5 py-2 rounded-full bg-[#c6362c]/90 text-[#fff3de] hover:bg-[#3fc1c0] hover:text-[#0f1115] transition-all shadow-sm"
                        >
                            GUSU 3D
                        </Link>
                        <Link 
                            href="/dunhuang-3d" 
                            className="hidden md:inline-flex text-[10px] font-black tracking-widest uppercase px-3 sm:px-5 py-2 rounded-full bg-[#c98a38]/90 text-[#fff6df] hover:bg-[#3fc1c0] hover:text-[#0f1115] transition-all shadow-sm"
                        >
                            DUNHUANG 3D
                        </Link>
                        <Link 
                            href="/yingxian-3d" 
                            className="hidden md:inline-flex text-[10px] font-black tracking-widest uppercase px-3 sm:px-5 py-2 rounded-full bg-[#8d5228]/95 text-[#ffebd0] hover:bg-[#3fc1c0] hover:text-[#0f1115] transition-all shadow-sm"
                        >
                            YINGXIAN 3D
                        </Link>
                        <Link 
                            href="/diy-lightbox" 
                            className="hidden md:inline-flex text-[10px] font-black tracking-widest uppercase px-3 sm:px-5 py-2 rounded-full bg-[#3f7a4d]/95 text-[#ecfdf5] hover:bg-[#3fc1c0] hover:text-[#0f1115] transition-all shadow-sm"
                        >
                            DIY LIGHTBOX
                        </Link>
                        <Link 
                            href="/xuankong-3d" 
                            className="hidden md:inline-flex text-[10px] font-black tracking-widest uppercase px-3 sm:px-5 py-2 rounded-full bg-[#a8422b]/95 text-[#ffece6] hover:bg-[#efb86e] hover:text-[#0f1115] transition-all shadow-sm"
                        >
                            XUANKONG 3D
                        </Link>
                        <Link 
                            href="/tulou-3d" 
                            className="hidden md:inline-flex text-[10px] font-black tracking-widest uppercase px-3 sm:px-5 py-2 rounded-full bg-[#b4682b]/95 text-[#fff1db] hover:bg-[#eab96e] hover:text-[#0f1115] transition-all shadow-sm"
                        >
                            TULOU 3D
                        </Link>
                        <Link 
                            href="/shuangdengdu-3d" 
                            className="hidden md:inline-flex whitespace-nowrap text-xs font-black tracking-widest uppercase px-3 sm:px-5 py-2 rounded-full bg-[#973f31]/95 text-[#ffe3ad] hover:bg-[#eab96e] hover:text-[#0f1115] transition-all shadow-sm"
                        >
                            双灯渡 3D
                        </Link>
                        <Link 
                            href="/beijing-metro" 
                            className="hidden md:inline-flex text-[10px] font-black tracking-widest uppercase px-3 sm:px-5 py-2 rounded-full bg-gradient-to-r from-[#c8102e] to-[#0065b3] text-white hover:from-[#3fc1c0] hover:to-[#3fc1c0] hover:text-[#0f1115] transition-all shadow-sm"
                        >
                            BEIJING METRO 1:1
                        </Link>
                        <Link 
                            href="/reports" 
                            className="text-[10px] font-black tracking-widest uppercase px-3 sm:px-5 py-2 rounded-full bg-white/10 text-white hover:bg-[#3fc1c0] transition-all shadow-sm"
                        >
                            REPORTS
                        </Link>
                        <Link 
                            href="/admin" 
                            className="text-[10px] font-black tracking-widest uppercase px-3 sm:px-5 py-2 rounded-full bg-white text-[#0f1115] hover:bg-[#3fc1c0] hover:text-white transition-all shadow-sm"
                        >
                            DASHBOARD
                        </Link>
                    </div>
                </div>
                <nav className="flex md:hidden items-center gap-2 overflow-x-auto border-t border-white/5 px-4 py-2 bg-[#1a1c20]">
                    <Link href="/zodiac" className="shrink-0 text-[10px] font-black tracking-widest uppercase px-3 py-2 rounded-full bg-white/10 text-white">
                        ZODIAC 3D
                    </Link>
                    <Link href="/solar-system" className="shrink-0 text-[10px] font-black tracking-widest uppercase px-3 py-2 rounded-full bg-white/10 text-white">
                        SOLAR 3D
                    </Link>
                    <Link href="/gusu-3d" className="shrink-0 text-[10px] font-black tracking-widest uppercase px-3 py-2 rounded-full bg-[#c6362c]/90 text-[#fff3de]">
                        GUSU 3D
                    </Link>
                    <Link href="/dunhuang-3d" className="shrink-0 text-[10px] font-black tracking-widest uppercase px-3 py-2 rounded-full bg-[#c98a38]/90 text-[#fff6df]">
                        DUNHUANG 3D
                    </Link>
                    <Link href="/yingxian-3d" className="shrink-0 text-[10px] font-black tracking-widest uppercase px-3 py-2 rounded-full bg-[#8d5228]/95 text-[#ffebd0]">
                        YINGXIAN 3D
                    </Link>
                    <Link href="/diy-lightbox" className="shrink-0 text-[10px] font-black tracking-widest uppercase px-3 py-2 rounded-full bg-[#3f7a4d]/95 text-[#ecfdf5]">
                        DIY LIGHTBOX
                    </Link>
                    <Link href="/xuankong-3d" className="shrink-0 text-[10px] font-black tracking-widest uppercase px-3 py-2 rounded-full bg-[#a8422b]/95 text-[#ffece6]">
                        XUANKONG 3D
                    </Link>
                    <Link href="/tulou-3d" className="shrink-0 text-[10px] font-black tracking-widest uppercase px-3 py-2 rounded-full bg-[#b4682b]/95 text-[#fff1db]">
                        TULOU 3D
                    </Link>
                    <Link href="/shuangdengdu-3d" className="shrink-0 whitespace-nowrap text-xs font-black tracking-widest uppercase px-3 py-2 rounded-full bg-[#973f31]/95 text-[#ffe3ad]">
                        双灯渡 3D
                    </Link>
                    <Link href="/beijing-metro" className="shrink-0 text-[10px] font-black tracking-widest uppercase px-3 py-2 rounded-full bg-gradient-to-r from-[#c8102e] to-[#0065b3] text-white">
                        BEIJING METRO 1:1
                    </Link>
                    <Link href="/reports" className="shrink-0 text-[10px] font-black tracking-widest uppercase px-3 py-2 rounded-full bg-white/10 text-white">
                        REPORTS
                    </Link>
                </nav>
            </header>

            {/* 2. 主内容交互区
                标题 "Banana Clone" 和 "搜索框" 已经合并在 HomeClient 内部。
                HomeClient 的顶部背景色为 [#0f1115] (更深的黑色)，
                这样就与上面的 header [#1a1c20] 形成了截图中的两层色差。
            */}
            <main className="relative">
                <HomeClient 
                    initialPrompts={initialData} 
                />
            </main>

            {/* 3. 页脚 */}
            <footer className="py-16 border-t border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-[#0f1115]">
                <div className="container mx-auto px-6 text-center text-slate-400 dark:text-slate-600 text-[10px] font-black tracking-[0.3em] uppercase">
                    © 2025 BANANA CLONE · CURATED AI PROMPT GALLERY
                </div>
            </footer>
        </div>
    );
}
