import kiosk from "@kiosk/kiosk.html";
import { moduleRoutes } from "@modules";
import { prefixKeys } from "@/utils";

const staticRoutes = { "/": kiosk };

const routes = {
    ...staticRoutes,
    ...prefixKeys("/modules", moduleRoutes),
};

export { routes };
