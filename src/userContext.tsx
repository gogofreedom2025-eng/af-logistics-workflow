import { createContext, useContext, useState, type ReactNode } from "react";
import { DEMO_USERS, readUserId, writeUserId, type DemoUser, type DemoUserId } from "./user";

const UserContext = createContext<{ user: DemoUser; setUserId: (id: DemoUserId) => void } | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [userId, setUserIdState] = useState<DemoUserId>(() => readUserId());

  function setUserId(id: DemoUserId) {
    writeUserId(id);
    setUserIdState(id);
  }

  return <UserContext.Provider value={{ user: DEMO_USERS[userId], setUserId }}>{children}</UserContext.Provider>;
}

export function useDemoUser() {
  const value = useContext(UserContext);
  if (!value) throw new Error("useDemoUser must be used within UserProvider");
  return value;
}
