import { Review } from "@/schemas/review";
import { fetchModelSpecs } from "./model-specs";

export async function fetchReview(
  chainId: string,
  roundId: string,
  projectId: string
): Promise<{ name: string; profileUrl: string; review: Review }[]> {
  const agents = await fetchModelSpecs();
  if (!roundId || !projectId || !chainId)
    throw new Error("Round ID, project ID, and chain ID are required");
  const reviewURL = `https://raw.githubusercontent.com/evalscience/deepgov-gg23-advisors/refs/heads/main/applications/${chainId}/${roundId}/${projectId}`;
  return Promise.all(
    agents.reverse().map(async (agent) => {
      return {
        name: toTitleCase(agent.name),
        profileUrl: agent.profileUrl,
        review: await fetch(`${reviewURL}/review-${agent.name}.json`)
          .then((r) => r.json() as Promise<Review>)
          .catch((e) => {
            console.error(e);
            return null;
          }),
      };
    })
  );
}

function toTitleCase(input: string): string {
  return input
    .split("-") // split on hyphens
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()) // title case
    .join(" "); // join with space
}
