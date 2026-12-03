async function getJoke() {
  const response = await fetch("https://icanhazdadjoke.com/", {
    headers: {
      Accept: "application/json",
      "User-Agent": "Writing JavaScript action GitHub Skills exercise.",
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    throw new Error(`The joke API returned HTTP ${response.status}.`);
  }
  const result = await response.json();
  if (typeof result?.joke !== "string" || result.joke.trim().length === 0) {
    throw new Error("The joke API did not return a nonempty joke.");
  }
  return result.joke;
}

export default getJoke;
