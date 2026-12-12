import type { FC } from "react";
import { KioskLayout } from "@kiosk/layout";
import { useCarousel } from "@kiosk/hooks/use_carousel";
import { DebugScreen } from "@kiosk/debug";
import { useDebugScreen } from "@kiosk/hooks/use_debug_screen";
import { useServerStatus } from "@kiosk/hooks/use_server_status";
import { SCREENS } from "@kiosk/screens";
import { UpdatingScreen } from "@kiosk/updating";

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
    const { info, updating } = useServerStatus();
    const showDebug = useDebugScreen(info);

    if (updating) return <UpdatingScreen />;
    if (!info) return null;
    if (showDebug) return <DebugScreen info={info} />;
    return <ScreenRotation />;
};

export { Root };
