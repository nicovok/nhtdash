import type { FC } from "react";
import logo from "@kiosk/assets/logo.png";

const UpdatingScreen: FC = () => (
    <main className="flex h-screen w-screen flex-col items-center justify-center gap-16 bg-[#100909] font-mono text-white">
        <img src={logo} className="h-40" />
        <p className="animate-pulse text-6xl tracking-widest">UPDATING</p>
    </main>
);

export { UpdatingScreen };
