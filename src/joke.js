import request from "request-promise";

const options = {
  method: "GET",
  uri: "https://icanhazdadjoke.com/",
  headers: {
    Accept: "application/json",
    "User-Agent": "Writing JavaScript action GitHub Skills exercise.",
  },
  json: true,
  timeout: 15000,
};

async function getJoke() {
  const res = await request(options);
  if (typeof res?.joke !== "string" || res.joke.trim().length === 0) {
    throw new Error("The joke API did not return a nonempty joke.");
  }
  return res.joke;
}

export default getJoke;
