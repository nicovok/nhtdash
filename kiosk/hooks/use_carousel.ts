import { useEffect, useState } from "react";

type CarouselItem = { durationMs: number };

// Shows each item for its own `durationMs`, then moves to the next one, and loops.
function useCarousel<T extends CarouselItem>(items: T[]) {
    const [index, setIndex] = useState(0);
    // The list can get shorter; never point past its end.
    const safeIndex = items.length ? index % items.length : 0;
    const current = items[safeIndex];
    const duration = current?.durationMs;

    useEffect(() => {
        if (items.length <= 1 || duration === undefined) return;
        const timer = setTimeout(() => setIndex((safeIndex + 1) % items.length), duration);
        return () => clearTimeout(timer);
        // Depend on values, not on the array: a new array with the same items must not restart the timer.
    }, [safeIndex, duration, items.length]);

    return { current, index: safeIndex };
}

export { useCarousel, type CarouselItem };
