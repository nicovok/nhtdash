import { createCache } from "@/cache";
import type { AppModule } from "@modules/types";

type Deadline = {
    id: string;
    team: string;
    title: string;
    due: string;
};

const MOCK_DEADLINES = [
    { team: "Dev", title: "Livraison API v2", days: 0, hour: 17 },
    { team: "Ops", title: "Migration base de données", days: 1, hour: 9 },
    {
        team: "Design",
        title: "Maquettes application mobile",
        days: 2,
        hour: 12,
    },
    { team: "Support", title: "Clôture tickets T4", days: 3, hour: 18 },
    { team: "Dev", title: "Correctifs sécurité", days: 5, hour: 10 },
    { team: "Sales", title: "Offre client Alpha", days: 6, hour: 16 },
    { team: "Ops", title: "Renouvellement certificats SSL", days: 8, hour: 12 },
    { team: "Design", title: "Charte graphique site web", days: 11, hour: 17 },
    {
        team: "Dev",
        title: "Revue de code module facturation",
        days: 13,
        hour: 15,
    },
    { team: "Sales", title: "Rapport trimestriel", days: 18, hour: 12 },
    {
        team: "Support",
        title: "Formation nouveaux clients",
        days: 21,
        hour: 10,
    },
    { team: "Ops", title: "Plan de reprise d'activité", days: 27, hour: 17 },
];

async function fetchDeadlines(): Promise<Deadline[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return MOCK_DEADLINES.map(({ team, title, days, hour }, i) => {
        const due = new Date(today);
        due.setDate(today.getDate() + days);
        due.setHours(hour);
        return { id: `deadline-${i}`, team, title, due: due.toISOString() };
    }).sort((a, b) => a.due.localeCompare(b.due));
}

const cache = createCache({
    name: "deadlines",
    cron: "*/15 * * * *",
    fetch: fetchDeadlines,
});

const deadlinesModule: AppModule = {
    name: "deadlines",
    routes: {
        "/deadlines": () => Response.json(cache.get() ?? []),
    },
    start: cache.start,
};

export { type Deadline, deadlinesModule };
