export const USER_KEY = "af-lwe-user";

export type DemoUserId = "avery" | "jamie";

export type DemoUser = {
  id: DemoUserId;
  firstName: string;
  lastName: string;
  name: string;
  initials: string;
  role: string;
  email: string;
  homePath: string;
  homeLabel: string;
};

export const DEMO_USERS: Record<DemoUserId, DemoUser> = {
  avery: {
    id: "avery",
    firstName: "Avery",
    lastName: "North",
    name: "Avery North",
    initials: "AN",
    role: "Shipment Manager",
    email: "avery.north@compass.af.mil",
    homePath: "/shipments",
    homeLabel: "My shipments",
  },
  jamie: {
    id: "jamie",
    firstName: "Jamie",
    lastName: "East",
    name: "Jamie East",
    initials: "JE",
    role: "Service Validator",
    email: "jamie.east@compass.af.mil",
    homePath: "/tmo",
    homeLabel: "Review queue",
  },
};

export function readUserId(): DemoUserId {
  try {
    return localStorage.getItem(USER_KEY) === "jamie" ? "jamie" : "avery";
  } catch {
    return "avery";
  }
}

export function writeUserId(id: DemoUserId) {
  try {
    localStorage.setItem(USER_KEY, id);
  } catch {
    /* ignore private-mode storage failures */
  }
}
