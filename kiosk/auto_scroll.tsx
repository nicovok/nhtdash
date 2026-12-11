import { useEffect, useRef, type FC, type PropsWithChildren } from "react";

type AutoScrollProps = PropsWithChildren<{
    className?: string;
    speed?: number;
    pauseMs?: number;
}>;

const AutoScroll: FC<AutoScrollProps> = ({
    className = "",
    speed = 20,
    pauseMs = 4000,
    children,
}) => {
    const viewportRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const viewport = viewportRef.current;
        const content = contentRef.current;
        if (!viewport || !content) return;

        let frame = 0;
        let last = performance.now();
        let pausedUntil = last + pauseMs;
        let position = 0;
        let direction = 1;

        const step = (now: number) => {
            const seconds = (now - last) / 1000;
            last = now;
            const max = content.scrollHeight - viewport.clientHeight;

            if (max <= 0) {
                position = 0;
                direction = 1;
                pausedUntil = now + pauseMs;
            } else if (now >= pausedUntil) {
                position = Math.min(
                    max,
                    Math.max(0, position + direction * speed * seconds),
                );
                if (position === max || position === 0) {
                    direction = -direction;
                    pausedUntil = now + pauseMs;
                }
            }

            content.style.transform = `translateY(${-position}px)`;
            frame = requestAnimationFrame(step);
        };

        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [speed, pauseMs]);

    return (
        <div ref={viewportRef} className={`overflow-hidden ${className}`}>
            <div ref={contentRef} className="h-full will-change-transform">
                {children}
            </div>
        </div>
    );
};

export { AutoScroll };
