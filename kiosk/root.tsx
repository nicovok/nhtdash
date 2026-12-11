import { useEffect, useState, type FC } from "react";
import { KioskLayout } from "@kiosk/layout";
import { useCarousel } from "@kiosk/hooks/use_carousel";
import { DebugScreen } from "@kiosk/debug";
import { SCREENS } from "@kiosk/screens";

const DEBUG_SCREEN_MS = 10_000;

const ScreenRotation: FC = () => {
    const { current } = useCarousel(SCREENS);
    if (!current) return null;

    const Screen = current.component;
    return (
        <KioskLayout>
            <Screen key={current.id} />
        </KioskLayout>
    );
};

const Root: FC = () => {
    const [showDebug, setShowDebug] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => setShowDebug(false), DEBUG_SCREEN_MS);
        return () => clearTimeout(timer);
    }, []);

    return showDebug ? <DebugScreen /> : <ScreenRotation />;
};

export { Root };
