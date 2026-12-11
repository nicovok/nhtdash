import { useEffect, useState, type FC, type PropsWithChildren } from "react";
import logo from "@kiosk/assets/logo.png";

const Clock: FC = () => {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="text-right text-white">
            <div className="text-2xl font-semibold tabular-nums">
                {now.toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit",
                })}
            </div>
            <div className="text-lg capitalize">
                {now.toLocaleDateString("fr-FR", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                })}
            </div>
        </div>
    );
};

const Header: FC = () => {
    return (
        <div className="flex justify-between items-center">
            <img src={logo} className="h-12" />
            <Clock />
        </div>
    );
};

const Island: FC<PropsWithChildren<{ className?: string }>> = ({
    className = "",
    children,
}) => {
    return (
        <div
            className={`rounded-2xl border border-white/10 bg-linear-to-b from-[#261616] to-[#1b0f0f] p-4 shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_20px_60px_-10px_rgb(0_0_0/0.9),0_0_80px_-20px_rgb(220_38_38/0.12)] ${className}`}
        >
            {children}
        </div>
    );
};

const KioskLayout: FC<PropsWithChildren> = ({ children }) => {
    return (
        <>
            <div className="absolute top-0 z-[-2] h-screen w-screen bg-[#000000] bg-[radial-gradient(#ffffff26_1px,#100909_1px)] bg-[size:20px_20px]"></div>
            <main className="flex h-screen w-screen flex-col gap-4 p-4 text-white">
                <Header />
                <Island className="min-h-0 flex-1">{children}</Island>
            </main>
        </>
    );
};

export { KioskLayout };
