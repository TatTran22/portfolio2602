import { useIntl } from "react-intl";
import { database } from "~/database/context";

import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Tat Tran - Portfolio" },
    { name: "description", content: "Welcome to my portfolio" },
  ];
}

export async function action({ request }: Route.ActionArgs) {}

export async function loader({ context }: Route.LoaderArgs) {
  const db = database();

  return {
    message: context.VALUE_FROM_EXPRESS,
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const intl = useIntl();

  return (
    <div>{intl.formatMessage({ id: "home.greeting" })}</div>
  );
}
