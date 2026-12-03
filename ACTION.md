# Dad Joke action

The action fetches a random joke from [icanhazdadjoke.com](https://icanhazdadjoke.com/) and exposes the text as the `joke` output. It has no inputs or required secrets. It uses the GitHub runner's Node 24 runtime and needs network access to that public API.

```yaml
steps:
  - uses: actions/checkout@v7
  - id: joke
    uses: ./
  - name: Use the joke
    env:
      JOKE: ${{ steps.joke.outputs.joke }}
    run: printf '%s\n' "$JOKE"
```

For another repository, use `tyler-james-bridges/skills-write-javascript-actions@<full-commit-SHA>` in the action step. Replace the placeholder with the full SHA of the version you tested.

The included `Joke Action` workflow replies to issue comments that begin with `/joke`. That workflow needs `contents: read` and `issues: write` to check out the action and create the reply. The action itself only fetches the joke.

Requests time out after 15 seconds. HTTP errors, malformed JSON, and missing or empty joke text fail the action without setting an output.

The original GitHub Skills exercise required `request` and `request-promise`. After completing those stages, this version replaces both retired libraries with Node's built-in `fetch`. The course files remain intact.

Run `npm ci`, `npm test`, and `npm run build` to verify a change under Node 24. Commit the generated `dist` files with source changes. CI tests the source and isolated bundle, then checks that a fresh build matches the committed bundle.
