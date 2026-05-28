import type { User } from "next-auth"
import type { Session } from "next-auth"

declare module "next-auth" {
  interface User {
    id?: string
  }
  interface Session {
    user: {
      id?: string
    } & Session["user"]
  }
}
