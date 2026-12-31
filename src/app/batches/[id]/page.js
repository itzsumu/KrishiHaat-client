
import BatchDetailsClient from "./BatchDetailsClient";

export const instant = false;

export default async function BatchDetailsPage({ params }) {
  const { id } = await params;

  return <BatchDetailsClient batchId={id} />;
}
